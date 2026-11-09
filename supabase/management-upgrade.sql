-- Run after supabase_schema.sql. Back up the database first.
BEGIN;
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS billing_period text;
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS is_monthly boolean NOT NULL DEFAULT false;
CREATE SEQUENCE IF NOT EXISTS public.dlc_invoice_number_seq;
REVOKE ALL ON SEQUENCE public.dlc_invoice_number_seq FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.dlc_period(value text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT CASE WHEN value ~ '^20[0-9]{2}-(0[1-9]|1[0-2])($|-)' THEN substring(value from 1 for 7)
 ELSE substring(value from '(20[0-9]{2})') || '-' || CASE
 WHEN value ILIKE '%january%' THEN '01' WHEN value ILIKE '%february%' THEN '02'
 WHEN value ILIKE '%march%' THEN '03' WHEN value ILIKE '%april%' THEN '04'
 WHEN value ILIKE '%may%' THEN '05' WHEN value ILIKE '%june%' THEN '06'
 WHEN value ILIKE '%july%' THEN '07' WHEN value ILIKE '%august%' THEN '08'
 WHEN value ILIKE '%september%' THEN '09' WHEN value ILIKE '%october%' THEN '10'
 WHEN value ILIKE '%november%' THEN '11' WHEN value ILIKE '%december%' THEN '12' END END
$$;
UPDATE public.invoices SET billing_period=public.dlc_period(billing_month) WHERE billing_period IS NULL;
-- Existing duplicate numbers must be reconciled before this index can be created.
CREATE UNIQUE INDEX IF NOT EXISTS dlc_invoice_number_unique ON public.invoices(invoice_number);
CREATE UNIQUE INDEX IF NOT EXISTS dlc_monthly_invoice_unique ON public.invoices(student_id,billing_period)
 WHERE is_monthly AND status <> 'CANCELLED';

CREATE OR REPLACE FUNCTION public.dlc_validate_invoice() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE existing_number text;
BEGIN
 NEW.billing_period := public.dlc_period(NEW.billing_month);
 IF NEW.billing_period IS NULL THEN RAISE EXCEPTION 'Invalid billing month'; END IF;
 IF NEW.total_amount IS NULL OR NEW.total_amount < 0 OR coalesce(NEW.subtotal_amount,0) < 0
 OR coalesce(NEW.discount_amount,0) < 0 OR coalesce(NEW.tax_amount,0) < 0
 OR coalesce(NEW.discount_amount,0)>coalesce(NEW.subtotal_amount,0)
 OR NEW.total_amount <> round(coalesce(NEW.subtotal_amount,0)-coalesce(NEW.discount_amount,0)+coalesce(NEW.tax_amount,0),2)
 THEN RAISE EXCEPTION 'Invalid invoice amounts'; END IF;
 IF NEW.status NOT IN ('DRAFT','ISSUED','PENDING','PAID','OVERDUE','CANCELLED') THEN RAISE EXCEPTION 'Invalid invoice status'; END IF;
 IF NEW.status='PAID' AND nullif(NEW.paid_at,'') IS NULL THEN RAISE EXCEPTION 'Actual payment date is required'; END IF;
 IF TG_OP='INSERT' THEN
   SELECT invoice_number INTO existing_number FROM public.invoices WHERE id=NEW.id;
   NEW.invoice_number := coalesce(existing_number,'DLC-INV-'||substring(NEW.billing_period from 1 for 4)||'-S'||lpad(nextval('public.dlc_invoice_number_seq')::text,8,'0'));
 ELSE
   NEW.invoice_number := OLD.invoice_number;
   IF nullif(NEW.paid_at,'') IS NULL THEN NEW.paid_at := OLD.paid_at; END IF;
 END IF;
 IF NEW.status='PAID' AND nullif(NEW.receipt_number,'') IS NULL THEN NEW.receipt_number:=NEW.invoice_number; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS dlc_invoice_validate ON public.invoices;
CREATE TRIGGER dlc_invoice_validate BEFORE INSERT OR UPDATE ON public.invoices FOR EACH ROW EXECUTE FUNCTION public.dlc_validate_invoice();

CREATE TABLE IF NOT EXISTS public.invoice_history (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 invoice_id text NOT NULL,
 action text NOT NULL,
 actor_id uuid,
 changed_at timestamptz NOT NULL DEFAULT now(),
 before_record jsonb,
 after_record jsonb
);
CREATE INDEX IF NOT EXISTS dlc_invoice_history_lookup ON public.invoice_history(invoice_id,changed_at DESC);
ALTER TABLE public.invoice_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS dlc_invoice_history_read ON public.invoice_history;
CREATE POLICY dlc_invoice_history_read ON public.invoice_history FOR SELECT TO authenticated
 USING(public.dlc_role()='SUPER_ADMIN' OR EXISTS(SELECT 1 FROM public.invoices i JOIN public.students s ON s.id=i.student_id WHERE i.id=invoice_id AND s.user_id=auth.uid()::text));
-- No client write policies: history is written only by the trigger.
CREATE OR REPLACE FUNCTION public.dlc_audit_invoice() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF TG_OP='UPDATE' AND (to_jsonb(NEW)-'updated_at')=(to_jsonb(OLD)-'updated_at') THEN RETURN NEW; END IF;
 INSERT INTO public.invoice_history(invoice_id,action,actor_id,before_record,after_record)
 VALUES(CASE WHEN TG_OP='DELETE' THEN OLD.id ELSE NEW.id END,TG_OP,auth.uid(),
 CASE WHEN TG_OP='INSERT' THEN NULL ELSE to_jsonb(OLD) END,
 CASE WHEN TG_OP='DELETE' THEN NULL ELSE to_jsonb(NEW) END);
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS dlc_invoice_audit ON public.invoices;
CREATE TRIGGER dlc_invoice_audit AFTER INSERT OR UPDATE OR DELETE ON public.invoices FOR EACH ROW EXECUTE FUNCTION public.dlc_audit_invoice();

-- Serialize schedule writes so two users cannot concurrently book the same resource.
CREATE OR REPLACE FUNCTION public.dlc_validate_class() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE other public.classes; this_date text; other_date text;
BEGIN
 PERFORM pg_advisory_xact_lock(427291);
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id::text=NEW.tutor_id AND role='TUTOR') THEN RAISE EXCEPTION 'Select an existing teacher account'; END IF;
 IF NEW.end_time<=NEW.start_time THEN RAISE EXCEPTION 'End time must follow start time'; END IF;
 IF NEW.max_capacity<1 OR NEW.monthly_fee_myr<0 THEN RAISE EXCEPTION 'Invalid class capacity or fee'; END IF;
 IF NEW.max_capacity < (SELECT count(*) FROM public.students s WHERE s.enrolled_classes ? NEW.id) THEN RAISE EXCEPTION 'Capacity is lower than enrolled students'; END IF;
 this_date:=nullif(NEW.details->>'specificDate','');
 FOR other IN SELECT * FROM public.classes c WHERE c.id<>NEW.id AND c.start_time<NEW.end_time AND NEW.start_time<c.end_time LOOP
   other_date:=nullif(other.details->>'specificDate','');
   IF this_date IS NOT NULL AND other_date IS NOT NULL AND this_date<>other_date THEN CONTINUE; END IF;
   IF this_date IS NULL AND other_date IS NULL AND NEW.day_of_week<>other.day_of_week THEN CONTINUE; END IF;
   IF this_date IS NOT NULL AND other_date IS NULL AND extract(isodow FROM this_date::date)<>other.day_of_week THEN CONTINUE; END IF;
   IF this_date IS NULL AND other_date IS NOT NULL AND extract(isodow FROM other_date::date)<>NEW.day_of_week THEN CONTINUE; END IF;
   IF NEW.tutor_id=other.tutor_id THEN RAISE EXCEPTION 'Teacher conflict with %',other.name; END IF;
   IF lower(trim(NEW.classroom))=lower(trim(other.classroom)) THEN RAISE EXCEPTION 'Room conflict with %',other.name; END IF;
   IF EXISTS(SELECT 1 FROM public.students s WHERE (s.enrolled_classes ? NEW.id OR coalesce(NEW.details->'enrolledStudentIds','[]') ? s.id) AND (s.enrolled_classes ? other.id OR coalesce(other.details->'enrolledStudentIds','[]') ? s.id))
   OR EXISTS(SELECT 1 FROM jsonb_array_elements_text(coalesce(NEW.details->'enrolledStudentIds','[]')) n WHERE coalesce(other.details->'enrolledStudentIds','[]') ? n.value)
   THEN RAISE EXCEPTION 'Student conflict with %',other.name; END IF;
 END LOOP;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS dlc_class_validate ON public.classes;
CREATE TRIGGER dlc_class_validate BEFORE INSERT OR UPDATE ON public.classes FOR EACH ROW EXECUTE FUNCTION public.dlc_validate_class();

CREATE OR REPLACE FUNCTION public.dlc_validate_enrollment() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE a public.classes; b public.classes; ad text; bd text;
BEGIN
 IF TG_OP='UPDATE' AND NEW.enrolled_classes IS NOT DISTINCT FROM OLD.enrolled_classes THEN RETURN NEW; END IF;
 PERFORM pg_advisory_xact_lock(427291);
 IF jsonb_typeof(NEW.enrolled_classes)<>'array' THEN RAISE EXCEPTION 'Enrolled classes must be an array'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements_text(NEW.enrolled_classes) j WHERE NOT EXISTS(SELECT 1 FROM public.classes c WHERE c.id=j.value)) THEN RAISE EXCEPTION 'An enrolled class no longer exists'; END IF;
 FOR a IN SELECT * FROM public.classes c WHERE NEW.enrolled_classes ? c.id LOOP
   IF (SELECT count(*) FROM public.students s WHERE s.id<>NEW.id AND s.enrolled_classes ? a.id)>=a.max_capacity THEN RAISE EXCEPTION 'Class is full: %',a.name; END IF;
   FOR b IN SELECT * FROM public.classes c WHERE NEW.enrolled_classes ? c.id AND c.id>a.id AND c.start_time<a.end_time AND a.start_time<c.end_time LOOP
     ad:=nullif(a.details->>'specificDate','');bd:=nullif(b.details->>'specificDate','');
     IF ad IS NOT NULL AND bd IS NOT NULL AND ad<>bd THEN CONTINUE; END IF;
     IF ad IS NULL AND bd IS NULL AND a.day_of_week<>b.day_of_week THEN CONTINUE; END IF;
     IF ad IS NOT NULL AND bd IS NULL AND extract(isodow FROM ad::date)<>b.day_of_week THEN CONTINUE; END IF;
     IF ad IS NULL AND bd IS NOT NULL AND extract(isodow FROM bd::date)<>a.day_of_week THEN CONTINUE; END IF;
     RAISE EXCEPTION 'Student classes overlap: % / %',a.name,b.name;
   END LOOP;
 END LOOP;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS dlc_student_enrollment_validate ON public.students;
CREATE TRIGGER dlc_student_enrollment_validate BEFORE INSERT OR UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION public.dlc_validate_enrollment();

CREATE OR REPLACE FUNCTION public.dlc_cleanup_class() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 UPDATE public.students SET enrolled_classes=enrolled_classes-OLD.id,
 details=jsonb_set(details,'{enrolledClasses}',coalesce(enrolled_classes,'[]')-OLD.id)
 WHERE enrolled_classes ? OLD.id;
 RETURN OLD;
END $$;
DROP TRIGGER IF EXISTS dlc_class_cleanup ON public.classes;
CREATE TRIGGER dlc_class_cleanup AFTER DELETE ON public.classes FOR EACH ROW EXECUTE FUNCTION public.dlc_cleanup_class();
COMMIT;

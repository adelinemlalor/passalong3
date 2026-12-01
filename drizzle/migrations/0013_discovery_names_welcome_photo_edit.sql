ALTER TABLE public.profiles ADD COLUMN welcomed boolean NOT NULL DEFAULT false;
UPDATE public.profiles SET welcomed = true;

CREATE OR REPLACE FUNCTION public.find_circles()
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$ BEGIN IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in first'; END IF; RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'type',c.type,'description',c.description,'general_area',c.general_area,'photo_url',c.photo_url,'join_rule',c.join_rule,'email_domain',coalesce(c.required_email_domain,c.email_domain),'member_count',(SELECT count(*) FROM public.circle_members m WHERE m.circle_id=c.id AND m.status='active'),'membership_status',(SELECT m.status FROM public.circle_members m WHERE m.circle_id=c.id AND m.user_id=auth.uid()))),'[]') FROM public.circles c WHERE (c.join_rule IN('open','request') OR c.required_email_domain IS NOT NULL) AND NOT c.is_test); END $function$;

CREATE OR REPLACE FUNCTION public.passalong_category_action(action text, payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE result jsonb; BEGIN IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in first'; END IF;
IF action='profile' THEN UPDATE public.profiles SET pickup_times=CASE WHEN payload ? 'pickup_times' THEN ARRAY(SELECT jsonb_array_elements_text(payload->'pickup_times')) ELSE pickup_times END,claim_emails=coalesce((payload->>'claim_emails')::boolean,claim_emails),message_emails=coalesce((payload->>'message_emails')::boolean,message_emails),welcomed=welcomed OR coalesce((payload->>'welcomed')::boolean,false) WHERE id=auth.uid(); END IF;
IF action='edit_item' AND coalesce(payload->>'photo_path','')<>'' THEN
  IF split_part(payload->>'photo_path','/',1)<>auth.uid()::text OR payload->>'photo_path' LIKE '%..%' THEN RAISE EXCEPTION 'Choose a photo you uploaded'; END IF;
  UPDATE public.items SET photo_path=payload->>'photo_path' WHERE id=(payload->>'item_id')::uuid AND giver_id=auth.uid() AND status IN('available','expired');
END IF;
IF action IN('post','wish','edit_item') AND lower(payload->>'category')='other' THEN IF length(public.clean_text(payload->>'custom_category')) NOT BETWEEN 1 AND 30 THEN RAISE EXCEPTION 'Custom categories must be 1–30 characters'; END IF; PERFORM set_config('passalong.custom_category',public.clean_text(payload->>'custom_category'),true); END IF;
result=public.passalong_circle_action(action,payload); IF action='profile' THEN INSERT INTO public.events(user_id,name) VALUES(auth.uid(),'profile_updated'); END IF; RETURN result; END $function$;
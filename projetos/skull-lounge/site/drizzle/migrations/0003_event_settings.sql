CREATE TABLE public.event_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  title text NOT NULL DEFAULT 'Skull Night',
  date date NOT NULL DEFAULT '2026-12-12',
  time text NOT NULL DEFAULT '23h',
  end_time text NOT NULL DEFAULT '5h',
  venue text NOT NULL DEFAULT 'Skull Lounge & Nightclub',
  address text NOT NULL DEFAULT 'Endereço do evento',
  city text NOT NULL DEFAULT 'Sua cidade',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.event_settings TO anon, authenticated;
GRANT UPDATE, INSERT ON public.event_settings TO authenticated;
GRANT ALL ON public.event_settings TO service_role;
ALTER TABLE public.event_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads event" ON public.event_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins update event" ON public.event_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert event" ON public.event_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.event_settings (id) VALUES (1);
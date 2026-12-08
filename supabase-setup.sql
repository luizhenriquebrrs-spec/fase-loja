-- ============================================================
-- FASE · Configuração do banco (Supabase > SQL Editor > Run)
-- ============================================================

create table if not exists public.products (
  id text primary key,
  name text not null,
  price numeric(10,2) not null default 0,
  description text default '',
  image text default '',
  active boolean not null default true,
  sort int not null default 0,
  colors jsonb not null default '[]'::jsonb,
  sizes jsonb not null default '[]'::jsonb,
  stock jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  key text primary key,
  value text not null default ''
);

-- Lista de e-mails com acesso ao painel (só quem estiver aqui E com e-mail confirmado edita)
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security;

create schema if not exists private;
grant usage on schema private to authenticated;
create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = public, auth as $$
  select exists (
    select 1 from auth.users u join public.admins a on lower(a.email) = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

alter table public.products enable row level security;
alter table public.settings enable row level security;

-- Qualquer visitante pode LER; só admins (tabela admins) podem ALTERAR
drop policy if exists "leitura publica produtos" on public.products;
create policy "leitura publica produtos" on public.products for select using (true);
drop policy if exists "admin altera produtos" on public.products;
create policy "admin altera produtos" on public.products for all to authenticated using (private.is_admin()) with check (private.is_admin());

drop policy if exists "leitura publica settings" on public.settings;
create policy "leitura publica settings" on public.settings for select using (true);
drop policy if exists "admin altera settings" on public.settings;
create policy "admin altera settings" on public.settings for all to authenticated using (private.is_admin()) with check (private.is_admin());

-- Bucket público para as fotos dos produtos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos','produtos', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do nothing;
drop policy if exists "fotos admin envia" on storage.objects;
create policy "fotos admin envia" on storage.objects for insert to authenticated with check (bucket_id = 'produtos' and private.is_admin());
drop policy if exists "fotos admin altera" on storage.objects;
create policy "fotos admin altera" on storage.objects for update to authenticated using (bucket_id = 'produtos' and private.is_admin());
drop policy if exists "fotos admin apaga" on storage.objects;
create policy "fotos admin apaga" on storage.objects for delete to authenticated using (bucket_id = 'produtos' and private.is_admin());

-- Cadastre aqui o e-mail da administradora (o usuário é criado em Authentication > Users):
-- insert into public.admins (email) values ('seuemail@exemplo.com');

-- Catálogo inicial (estoque de exemplo: 5 por variação — ajuste no admin)
insert into public.products (id,name,price,description,image,active,sort,colors,sizes,stock) values
('tres-lacos','T-shirt Três Laços',40,'Malha macia com três lacinhos vermelhos estampados.','img/tres-lacos.jpg',true,1,'[{"name":"Off-white","hex":"#F3EEE6"}]'::jsonb,'["P","M","G","GG"]'::jsonb,'{"Off-white|P":5,"Off-white|M":5,"Off-white|G":5,"Off-white|GG":5}'::jsonb),
('o-nome-jesus','T-shirt O Nome Jesus',40,'Estampa “O nome Jesus, acima de todos” em dourado.','img/o-nome-jesus.jpg',true,2,'[{"name":"Terracota","hex":"#A9452F"}]'::jsonb,'["P","M","G","GG"]'::jsonb,'{"Terracota|P":5,"Terracota|M":5,"Terracota|G":5,"Terracota|GG":5}'::jsonb),
('abencoada','T-shirt Abençoada',40,'Escrita “Abençoada” delicada no colo.','img/abencoada.jpg',true,3,'[{"name":"Vermelha","hex":"#B3262B"}]'::jsonb,'["P","M","G","GG"]'::jsonb,'{"Vermelha|P":5,"Vermelha|M":5,"Vermelha|G":5,"Vermelha|GG":5}'::jsonb),
('estampa-jesus','T-shirt Estampa Jesus',40,'Jesus na frente e nas costas, estampa dourada.','img/estampa-jesus.jpg',true,4,'[{"name":"Terracota","hex":"#A9452F"}]'::jsonb,'["P","M","G","GG"]'::jsonb,'{"Terracota|P":5,"Terracota|M":5,"Terracota|G":5,"Terracota|GG":5}'::jsonb),
('poa-coracao','T-shirt Poá de Coração',40,'Poá de coraçõezinhos brancos.','img/poa-coracao.jpg',true,5,'[{"name":"Terracota","hex":"#A9452F"},{"name":"Rosa","hex":"#E58BA0"},{"name":"Verde","hex":"#0F5E58"}]'::jsonb,'["P","M","G","GG"]'::jsonb,'{"Terracota|P":5,"Terracota|M":5,"Terracota|G":5,"Terracota|GG":5,"Rosa|P":5,"Rosa|M":5,"Rosa|G":5,"Rosa|GG":5,"Verde|P":5,"Verde|M":5,"Verde|G":5,"Verde|GG":5}'::jsonb),
('coracoes-dourados','T-shirt Corações Dourados',40,'Corações dourados desenhados à mão.','img/coracoes-dourados.jpg',true,6,'[{"name":"Preta","hex":"#1D1D1D"}]'::jsonb,'["P","M","G","GG"]'::jsonb,'{"Preta|P":5,"Preta|M":5,"Preta|G":5,"Preta|GG":5}'::jsonb),
('coracao-onca','T-shirt Coração e Onça',40,'Quadrados de corações com detalhe em onça.','img/coracao-onca.jpg',true,7,'[{"name":"Nude","hex":"#EBD3C0"}]'::jsonb,'["P","M","G","GG"]'::jsonb,'{"Nude|P":5,"Nude|M":5,"Nude|G":5,"Nude|GG":5}'::jsonb),
('bordado-flores','T-shirt Bordado de Flores',50,'Bordado floral delicado no peito.','img/bordado-flores.jpg',true,8,'[{"name":"Preta","hex":"#1D1D1D"}]'::jsonb,'["P","M","G","GG"]'::jsonb,'{"Preta|P":5,"Preta|M":5,"Preta|G":5,"Preta|GG":5}'::jsonb),
('baby-look-pingente','Baby Look c/ Pingente',50,'Modelagem baby look com pingente de coração dourado.','img/baby-look-pingente.jpg',true,9,'[{"name":"Verde","hex":"#1F5A3A"},{"name":"Vermelha","hex":"#B3262B"},{"name":"Marrom","hex":"#5A3527"},{"name":"Marinho","hex":"#1C2742"}]'::jsonb,'["P","M","G","GG"]'::jsonb,'{"Verde|P":5,"Verde|M":5,"Verde|G":5,"Verde|GG":5,"Vermelha|P":5,"Vermelha|M":5,"Vermelha|G":5,"Vermelha|GG":5,"Marrom|P":5,"Marrom|M":5,"Marrom|G":5,"Marrom|GG":5,"Marinho|P":5,"Marinho|M":5,"Marinho|G":5,"Marinho|GG":5}'::jsonb),
('listrada-coracao','T-shirt Listrada Bordado Coração',60,'Listrada com gola contrastante e coração bordado.','img/listrada-coracao.jpg',true,10,'[{"name":"Cinza","hex":"#8E959E"},{"name":"Terracota","hex":"#A9452F"},{"name":"Marinho","hex":"#1C2742"},{"name":"Rosa","hex":"#E9B9C3"}]'::jsonb,'["P","M","G","GG"]'::jsonb,'{"Cinza|P":5,"Cinza|M":5,"Cinza|G":5,"Cinza|GG":5,"Terracota|P":5,"Terracota|M":5,"Terracota|G":5,"Terracota|GG":5,"Marinho|P":5,"Marinho|M":5,"Marinho|G":5,"Marinho|GG":5,"Rosa|P":5,"Rosa|M":5,"Rosa|G":5,"Rosa|GG":5}'::jsonb),
('trico','T-shirt Tricô',60,'Malha tricô com etiqueta bordada.','img/trico.jpg',true,11,'[{"name":"Terracota","hex":"#A9452F"}]'::jsonb,'["P","M","G","GG"]'::jsonb,'{"Terracota|P":5,"Terracota|M":5,"Terracota|G":5,"Terracota|GG":5}'::jsonb)
on conflict (id) do nothing;

insert into public.settings (key,value) values ('whatsapp','5585999999999'),('instagram','faseconceito'),('aviso','')
on conflict (key) do nothing;

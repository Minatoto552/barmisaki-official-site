// Instance leaders (IL) and where to send a request-invite, by admin member id. Kept on the site side because
// the admin console has no field for it; add or remove people here.
export const instanceLeaders: Record<string, { name: string; requestUrl: string }> = {
  'c45095b8-7b22-46a6-b6d9-0d432133fd5e': { name: '桜庭ルイ', requestUrl: 'https://vrchat.com/home/user/usr_62df373b-7b8c-4acd-b02d-0aa5a985778b' },
  '9fb4fc14-1a97-4504-b856-dc9a641aedcf': { name: 'みな_とと', requestUrl: 'https://vrchat.com/home/user/usr_95986bdb-3778-4e2e-a37e-f8f5b857bc81' },
  '2f922da8-44bd-48f9-a82b-33fbc4c0f9b3': { name: 'ゆらぎ・L', requestUrl: 'https://vrchat.com/home/user/usr_0b6dd151-0eb2-48ef-90c2-40b19c4a4d58' },
  '7559e790-c839-4fa7-a04e-58b1d103841d': { name: 'フジジ_Ge', requestUrl: 'https://x.com/wvS9ISGLRB42844' },
};

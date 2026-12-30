let csrfToken = '';
export async function initialiseSession(){const data=await request('/api/session');csrfToken=data.csrfToken||'';return data.user||null}
export function setCsrf(token){csrfToken=token||''}
export async function request(url,options={}){
  const headers={'Accept':'application/json',...(options.headers||{})};
  if(options.body && !(options.body instanceof FormData)) headers['Content-Type']='application/json';
  if(['POST','PUT','PATCH','DELETE'].includes((options.method||'GET').toUpperCase())) headers['X-CSRF-Token']=csrfToken;
  const response=await fetch(url,{...options,headers,credentials:'same-origin'});
  const type=response.headers.get('content-type')||'';const data=type.includes('application/json')?await response.json():await response.text();
  if(!response.ok) throw new Error(data.message||data.error||'Something went wrong. Please try again.');
  return data;
}
export const get=(url)=>request(url);
export const post=(url,data)=>request(url,{method:'POST',body:JSON.stringify(data)});

import NextAuth from 'next-auth';
export const authConfigured=Boolean(process.env.AUTH_SECRET&&process.env.OIDC_ISSUER&&process.env.OIDC_CLIENT_ID&&process.env.OIDC_CLIENT_SECRET);
export const {handlers,auth,signIn,signOut}=NextAuth({
 secret:process.env.AUTH_SECRET,
 session:{strategy:'jwt',maxAge:3600},
 providers:authConfigured?[{id:'official',name:'园区官方账号',type:'oidc',issuer:process.env.OIDC_ISSUER,clientId:process.env.OIDC_CLIENT_ID,clientSecret:process.env.OIDC_CLIENT_SECRET,checks:['pkce','state'],profile(p){return {id:p.sub,name:p.name,email:p.email}}}]:[],
 callbacks:{async jwt({token,account}){if(account){token.principal=`${process.env.OIDC_ISSUER}|${account.providerAccountId}`}return token},async session({session,token}){if(session.user)session.user.id=String(token.principal??'');return session}}
});

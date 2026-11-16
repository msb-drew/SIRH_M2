export function sessionCookieOptions<T extends {maxAge?:number;expires?:Date}>(options:T,remember:boolean):T {
 // Never turn a cookie deletion into a session cookie.
 if(remember||options.maxAge===0)return options;
 const {maxAge:_maxAge,expires:_expires,...session}=options;return session as T;
}

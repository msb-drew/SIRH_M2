'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
export function NavLink({href,children,excludePath}:{href:string;children:React.ReactNode;excludePath?:string}){const path=usePathname();return <Link href={href} aria-current={path!==excludePath&&(path===href||path.startsWith(href+'/'))?'page':undefined}>{children}</Link>}

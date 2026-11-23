'use client';
import {createContext,useContext,useState} from 'react';
const Context=createContext<{transfer:string;setTransfer:(text:string)=>void}>({transfer:'',setTransfer:()=>{}});
/** Volatile state only: imported text is never saved to browser storage. Profile changes remount it. */
export function AIWorkProvider({children}:{children:React.ReactNode}){const [transfer,setTransfer]=useState('');return <Context.Provider value={{transfer,setTransfer}}>{children}</Context.Provider>}
export const useAIWork=()=>useContext(Context);

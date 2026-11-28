'use client';
import {LInput} from '@/components/i18n';

import {T} from '@/components/i18n';

import {useRef,useState} from 'react';import {UploadCloud} from 'lucide-react';
export function AdpFileDrop(){const input=useRef<HTMLInputElement>(null),[name,setName]=useState(''),[dragging,setDragging]=useState(false);function validate(file?:File){const message=file&&file.size>4194304?'Le document dépasse 4 Mo. Réduisez sa taille avant l’envoi.':'';input.current?.setCustomValidity(message);if(message)input.current?.reportValidity();setName(file?.name||'');}return <label className={'adp-dropzone wide '+(dragging?'dragging':'')} onDragOver={event=>{event.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={event=>{event.preventDefault();setDragging(false);const file=event.dataTransfer.files[0];if(!file||!input.current)return;const files=new DataTransfer();files.items.add(file);input.current.files=files.files;validate(file);}}><UploadCloud size={26}/><strong><T k={"Déposez votre document ou sélectionnez un fichier"}/></strong><LInput ref={input} type="file" name="file" aria-label="Fichier à ajouter" accept="application/pdf,image/png,image/jpeg" required onChange={event=>validate(event.currentTarget.files?.[0])}/><small><T k={"PDF, PNG ou JPEG · 4 Mo maximum"}/></small><span role="status">{name?'Fichier sélectionné : '+name:''}</span></label>;}

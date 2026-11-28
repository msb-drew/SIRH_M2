'use client';
import {LDiv} from '@/components/i18n';

import {useEffect} from 'react';
/** The global assistant moves here; there is never a second conversation instance. */
export function AssistantPageHost(){useEffect(()=>{window.dispatchEvent(new Event('noria-assistant-page-ready'))},[]);return <LDiv id="noria-assistant-page" className="assistant-page-host" aria-label="Espace de conversation"></LDiv>}

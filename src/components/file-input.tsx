'use client';
export function FileInput(){return <input type="file" name="file" accept="application/pdf,image/jpeg,image/png" required onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.setCustomValidity(file&&file.size>4194304?'Le document dépasse 4 Mo. Réduisez sa taille avant l’envoi.':'');e.currentTarget.reportValidity()}}/>}

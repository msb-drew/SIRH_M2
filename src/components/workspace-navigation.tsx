'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Activity, BriefcaseBusiness, CalendarDays, ChevronDown, FolderClosed, GraduationCap,
  HeartPulse, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen,
  Settings, Sparkles, Upload, Users, Wallet, X,
} from 'lucide-react';
import type { Role } from '@/lib/types';

const destinations = [
  { path: '/tableau-de-bord', label: 'Vue d’ensemble', icon: LayoutDashboard },
  { path: '/collaborateurs', label: 'Collaborateurs', icon: Users },
  { path: '/administration', label: 'Administration', icon: FolderClosed, children: [
    ['Dossiers et documents', 'dossiers'], ['Organigramme', 'organigramme'], ['Échéances', 'echeances'],
  ] },
  { path: '/gta', label: 'Temps et absences', icon: CalendarDays, children: [
    ['Planning', 'planning'], ['Mes absences', 'absences'], ['Validations', 'validations'], ['Tableau de bord GTA', 'bilan'],
  ] },
  { path: '/formation', label: 'Formation', icon: GraduationCap, children: [
    ['Catalogue', 'catalogue'], ['Plan et inscriptions', 'inscriptions'], ['Habilitations', 'habilitations'], ['Bilan formation', 'bilan'], ['Historique individuel', 'historique'],
  ] },
  { path: '/recrutement', label: 'Recrutement et mobilité', icon: BriefcaseBusiness, children: [
    ['Offres d’emploi', 'offres'], ['Mes candidatures et cooptations', 'mes-demarches'], ['Alertes emploi', 'alertes'], ['Candidats', 'candidats'], ['Entretiens de recrutement', 'entretiens'], ['Intégration', 'integration'], ['Statistiques', 'statistiques'],
  ] },
  { path: '/performance', label: 'Entretiens et performance', icon: Activity, children: [
    ['Campagnes', 'campagnes'], ['Évaluations', 'evaluations'], ['Objectifs', 'objectifs'], ['Échéances', 'echeances'], ['Résultats', 'resultats'],
  ] },
  { path: '/reporting', label: 'Reporting RH', icon: LayoutDashboard },
  { path: '/evp', label: 'Variables de paie', icon: Wallet },
  { path: '/applications-rh', label: 'Applications RH', icon: Sparkles },
  { path: '/sante', label: 'Santé au travail', icon: HeartPulse, children: [
    ['Prendre rendez-vous', 'rendez-vous'], ['Mes rendez-vous', 'mes-rendez-vous'], ['Mes visites', 'mes-visites'], ['Informations et démarches', 'informations'],
  ] },
  { path: '/import', label: 'Importer le CSV', icon: Upload },
  { path: '/parametres', label: 'Paramètres et audit', icon: Settings },
] as const;

export function WorkspaceNavigation({ product, role, profile, header, children }: {
  product: string;
  role: Role;
  profile: ReactNode;
  header: ReactNode;
  children: ReactNode;
}) {
  const path = usePathname();
  const activePath = '/' + path.split('/')[1];
  const [group, setGroup] = useState(activePath);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const closeMobile = () => {
    setMobileOpen(false);
    requestAnimationFrame(() => mobileToggle.current?.focus());
  };
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 901px)');
    const reset = () => { if (desktop.matches) setMobileOpen(false); };
    desktop.addEventListener('change', reset);
    return () => desktop.removeEventListener('change', reset);
  }, []);
  useEffect(() => { if (mobileOpen) closeButton.current?.focus(); }, [mobileOpen]);
  const hr = role === 'RH_ADMIN';
  const staff = role !== 'COLLABORATEUR';

  return <div className="app-shell" data-collapsed={collapsed} data-mobile-open={mobileOpen}
    onKeyDown={event => { if (event.key === 'Escape' && mobileOpen) closeMobile() }}>
    <a className="skip" href="#contenu">Aller au contenu</a>
    {mobileOpen && <button className="nav-scrim" aria-label="Fermer la navigation" onClick={closeMobile} />}
    <aside className="sidebar" id="navigation-sirh">
      <div className="sidebar-head">
        <Link href="/tableau-de-bord" className="brand" onClick={() => setMobileOpen(false)}>
          <span className="mark" aria-hidden="true">rh</span><span className="brand-name">{product}</span>
        </Link>
        <button className="icon-button desktop-nav-toggle" type="button" onClick={() => setCollapsed(!collapsed)}
          aria-expanded={!collapsed} aria-controls="navigation-sirh" aria-label={collapsed ? 'Développer la navigation' : 'Réduire la navigation'}>
          {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
        </button>
        <button ref={closeButton} className="icon-button mobile-nav-close" type="button" aria-label="Fermer la navigation" onClick={closeMobile}><X size={20} /></button>
      </div>
      <nav aria-label="Navigation principale">
        {destinations.filter(item => (hr || !['/import', '/parametres'].includes(item.path))
          && (staff || item.path !== '/reporting')).map(item => {
          const Icon = item.icon;
          const children = 'children' in item ? item.children.filter(([, view]) =>
            (staff || !['candidats', 'entretiens', 'integration', 'statistiques', 'validations', 'bilan-gta'].includes(view))
            && (staff || item.path !== '/gta' || view !== 'bilan')
            && (item.path !== '/sante' || !staff || view === 'rendez-vous')) : [];
          const active = activePath === item.path;
          const open = group === item.path && !collapsed;
          const sectionId = 'menu-' + item.path.slice(1);
          return <div className="nav-group" key={item.path}>
            <div className="nav-destination" data-active={active}>
              <Link href={item.path} title={item.label} aria-label={item.label}
                aria-current={active ? 'page' : undefined} onClick={() => {setGroup(item.path); setMobileOpen(false)}}>
                <Icon size={18} aria-hidden="true" /><span>{item.label}</span>
              </Link>
              {children.length > 0 && <button className="icon-button group-toggle" type="button"
                aria-label={(open ? 'Réduire ' : 'Développer ') + item.label} aria-expanded={open} aria-controls={sectionId}
                onClick={() => setGroup(open ? '' : item.path)}><ChevronDown size={15} /></button>}
            </div>
            {children.length > 0 && <div id={sectionId} className="nav-children" hidden={!open}>
              {children.map(([label, view]) => <Link key={view} href={item.path + '?vue=' + view}
                onClick={() => setMobileOpen(false)}>{label}</Link>)}
            </div>}
          </div>;
        })}
      </nav>
      {profile}
    </aside>
    <div className="workspace" inert={mobileOpen}>
      <header className="topbar">
        <button ref={mobileToggle} className="icon-button mobile-nav-toggle" type="button" aria-label="Ouvrir la navigation"
          aria-expanded={mobileOpen} aria-controls="navigation-sirh" onClick={() => setMobileOpen(true)}><Menu size={22} /></button>
        {header}
      </header>
      <main id="contenu" className="canvas">{children}</main>
      <footer className="footer">{product}</footer>
    </div>
  </div>;
}

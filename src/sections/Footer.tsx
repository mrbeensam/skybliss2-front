import { company } from '../data/company';
import { navigation } from '../data/navigation';
import { services } from '../data/services';
import { goTo } from '../utils/scroll';

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <img src={company.logo} alt={company.name} width="720" height="187" loading="lazy" />
        <p>{company.name}</p>
        <p>{company.intro}</p>
      </div>
      <nav aria-label="Footer">
        <h2>Navigate</h2>
        {navigation.map((n) => <a key={n.id} href={`#${n.id}`} onClick={(e) => { e.preventDefault(); goTo(n.id); }}>{n.label}</a>)}
      </nav>
      <div>
        <h2>Services</h2>
        {services.map((s) => <a key={s.id} href="#services">{s.name}</a>)}
      </div>
      <div>
        <h2>Contact</h2>
        <a href={`mailto:${company.email}`}>{company.email}</a>
        {company.phones.map((p) => <a key={p} href={`tel:${p.replace(/\s/g, '')}`}>{p}</a>)}
        {company.whatsapp && <a href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
        <address>{company.address}</address>
        <p>Branches: {company.branches.join(' · ')}</p>
        {company.socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
      </div>
      <p className="legal">© {new Date().getFullYear()} {company.name}</p>
    </footer>
  );
}

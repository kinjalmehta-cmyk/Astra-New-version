import { useState } from 'react';
import { ButtonText } from './ButtonText';
import { Icon } from './Icon';
import { Type } from './Type';

const LINKS: { label: string; menu?: boolean }[] = [
  { label: 'Product', menu: true },
  { label: 'Pentest', menu: true },
  { label: 'Pricing' },
  { label: 'Customers' },
  { label: 'Partners' },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className={open ? 'nav is-open' : 'nav'} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="nav__inner">
        <a href="#top" className="nav__logo" data-intro="logo" aria-label="Astra home">
          <span className="logo" />
        </a>
        <nav id="site-nav" className="nav__links" aria-label="Main">
          {LINKS.map((l) => (
            <a key={l.label} href={`#${l.label.toLowerCase()}`} data-intro="link" onClick={() => setOpen(false)}>
              <Type cut="medium">{l.label}</Type>
              {l.menu && <Icon name="chevron" size={16} />}
            </a>
          ))}
          <a href="#sign-in" className="nav__signin-mobile" onClick={() => setOpen(false)}>
            <Type cut="regular">Sign In</Type>
          </a>
        </nav>
        <div className="nav__end">
          <a href="#sign-in" className="nav__signin" data-intro="end">
            <Type cut="regular">Sign In</Type>
          </a>
          <a href="#sales" className="btn btn--nav" data-intro="end">
            <ButtonText label="sales" />
            <span className="btn__arrow">
              <Icon name="chevron" size={16} />
            </span>
          </a>
          <button
            type="button"
            className="nav__burger"
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}

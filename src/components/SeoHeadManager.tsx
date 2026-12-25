import React, { useEffect } from 'react';
import { useNetwork } from '../context/NetworkContext';
import { buildFaqPageJsonLd } from '../data/ukTenancyFaqData';
import { formatCurrencyPcm } from '../utils/format';

interface SeoMetaConfig {
  title: string;
  description: string;
}

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLinkTag(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export const SeoHeadManager: React.FC = () => {
  const { appArea, properties, selectedPublicPropertyId } = useNetwork();

  useEffect(() => {
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${window.location.pathname}`;
    const selectedProperty = selectedPublicPropertyId
      ? properties.find((p) => p.id === selectedPublicPropertyId)
      : null;

    let meta: SeoMetaConfig;
    if (appArea === 'public' && selectedProperty) {
      meta = {
        title: `${selectedProperty.title} (${selectedProperty.postcode}) | mols.network`,
        description: `Rent ${selectedProperty.area}, ${selectedProperty.city} ${selectedProperty.postcode} at ${formatCurrencyPcm(selectedProperty.rentPcm)}. Assured Periodic Tenancy (APT) with statutory deposit cap protection.`,
      };
    } else if (appArea === 'tenant') {
      meta = {
        title: 'Tenant Shortlist, Property Comparison & Viewings | mols.network',
        description:
          'Save favourite UK rental homes, compare statutory deposit and move-in costs side by side, and schedule in-person or live video viewings.',
      };
    } else if (appArea === 'regulations') {
      meta = {
        title: 'UK Tenancy & Renters’ Rights Act FAQ | mols.network',
        description:
          'Answers to the most searched UK tenancy questions: Assured Periodic Tenancies, 5/6-week deposit caps, 2-month notice, rent increases, pets, and bills.',
      };
    } else if (appArea === 'guides') {
      meta = {
        title: 'UK Renting Guides, Deposits & Landlord Checks | mols.network',
        description:
          'Practical UK renting advice on school catchments, 5-week deposit caps, inventories, removals, broadband connections, and landlord safety certificates.',
      };
    } else if (appArea === 'landlords') {
      meta = {
        title: 'For UK Landlords — Non-Exclusive Lettings | mols.network',
        description:
          'Instruct one trusted UK letting agent and reach vetted tenants across partner agencies with transparent splits and zero landlord contact exposure.',
      };
    } else {
      meta = {
        title: 'mols.network — Lettings MLS & Rental Listings',
        description:
          'A portal MLS where letting agents share open rental listings and offer each other a fee to cooperate. Connect offices, agree fee splits, and let homes faster.',
      };
    }

    document.title = meta.title;
    upsertLinkTag('canonical', canonicalUrl);

    upsertMetaTag('meta[name="description"]', 'name', 'description', meta.description);
    upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
    upsertMetaTag(
      'meta[property="og:description"]',
      'property',
      'og:description',
      meta.description
    );
    upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
    upsertMetaTag(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      meta.description
    );

    const faqJsonLd = buildFaqPageJsonLd(canonicalUrl);
    let scriptEl = document.head.querySelector<HTMLScriptElement>(
      'script#mols-faq-jsonld'
    );
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = 'mols-faq-jsonld';
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(faqJsonLd);
  }, [appArea, properties, selectedPublicPropertyId]);

  return null;
};

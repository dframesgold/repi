// Datos generales de la web. Si cambia el correo de contacto, se cambia aquí.
export const site = {
  name: "Repi",
  url: "https://somosrepi.com",
  appUrl: "https://app.somosrepi.com",
  contactEmail: "ventas@somosrepi.com",
};

export const contactHref = `mailto:${site.contactEmail}?subject=${encodeURIComponent(
  "Quiero probar Repi en mi negocio",
)}`;

/** Dirección que lleva el QR del mostrador. Va impresa: no se puede cambiar nunca. */
export const joinUrl = (slug: string) => `${process.env.NEXT_PUBLIC_SITE_URL || site.url}/t/${slug}`;

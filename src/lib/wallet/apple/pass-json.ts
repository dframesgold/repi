// Contenido (pass.json) de la tarjeta de Apple Wallet, tipo "storeCard".
// Documentación: https://developer.apple.com/documentation/walletpasses/pass
//
// Esto solo arma el JSON. pkpass.ts añade las imágenes y lo firma.
//
// ⚠️ webServiceURL y passTypeIdentifier no se cambian nunca (docs/ARQUITECTURA.md, sección 5).

export type ApplePassConfig = {
  teamId: string;
  passTypeId: string;
  /** p. ej. https://app.somosrepi.com/api/apple */
  webServiceURL: string;
};

export type ApplePassCard = {
  serialNumber: string;
  /** cards.apple_auth_token: mínimo 16 caracteres. */
  authToken: string;
  businessName: string;
  /** #RRGGBB */
  primaryColor: string;
  customerName: string;
  qrValue: string;
  progressLabel: string;
  rewardText: string;
  /** Aviso del negocio. El iPhone lo enseña como notificación cuando cambia. */
  latestMessage?: string;
};

export function hexToRgb(hex: string): string {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) throw new Error(`Color no válido: ${hex}`);
  return `rgb(${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${parseInt(m[3], 16)})`;
}

export function buildPassJson(config: ApplePassConfig, card: ApplePassCard) {
  if (card.authToken.length < 16) throw new Error("authenticationToken necesita al menos 16 caracteres");

  return {
    formatVersion: 1,
    passTypeIdentifier: config.passTypeId,
    teamIdentifier: config.teamId,
    serialNumber: card.serialNumber,
    authenticationToken: card.authToken,
    webServiceURL: config.webServiceURL,
    organizationName: card.businessName,
    description: `Tarjeta de sellos de ${card.businessName}`,
    logoText: card.businessName,
    backgroundColor: hexToRgb(card.primaryColor),
    foregroundColor: "rgb(255, 255, 255)",
    labelColor: "rgb(255, 255, 255)",
    sharingProhibited: true,
    barcodes: [
      {
        format: "PKBarcodeFormatQR",
        message: card.qrValue,
        messageEncoding: "iso-8859-1",
        altText: card.serialNumber.slice(-6).toUpperCase(),
      },
    ],
    storeCard: {
      // Los sellos van arriba y no en primaryFields, que se escribe encima de la imagen de los sellos.
      headerFields: [
        { key: "stamps", label: "SELLOS", value: card.progressLabel, changeMessage: "Tu tarjeta: %@" },
      ],
      secondaryFields: [{ key: "reward", label: "PREMIO", value: card.rewardText }],
      auxiliaryFields: [{ key: "name", label: "CLIENTE", value: card.customerName }],
      backFields: [
        // Al cambiar este campo, el iPhone enseña el texto como notificación. Sin aviso no lleva
        // changeMessage, para que quitarlo cuando el cliente vuelve no mande otra notificación.
        card.latestMessage
          ? { key: "message", label: "Último mensaje", value: card.latestMessage, changeMessage: "%@" }
          : { key: "message", label: "Último mensaje", value: "—" },
        { key: "about", label: "Repi", value: "Tarjeta de fidelización gestionada por Repi · somosrepi.com" },
      ],
    },
  };
}

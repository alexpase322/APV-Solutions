// Return and Refund Policy of APV Business Solutions LLC (physical NFC products).
// Same format as `legal.js`. Besides text, a paragraph can be `{ stats }`, `{ head, rows }` (table) or `{ steps }` (numbered list).
// Source: APV-Return-and-Refund-Policy-EN.docx, APV-Politica-de-Devoluciones-ES.docx
// Effective Date: December 26, 2026.

const META_EN = {
  effectiveDate: 'December 26, 2026',
  lastUpdated: 'December 26, 2026',
  company: 'APV Business Solutions LLC, a Florida limited liability company (EIN: 39-3906018)',
  contact: 'info@apvsolutions.tech',
};

const META_ES = {
  effectiveDate: '26 de diciembre de 2026',
  lastUpdated: '26 de diciembre de 2026',
  company: 'APV Business Solutions LLC, sociedad de responsabilidad limitada de Florida (EIN: 39-3906018)',
  contact: 'info@apvsolutions.tech',
};

const RETURNS_EN = {
  title: 'Return and Refund Policy',
  subtitle: 'APV Business Solutions LLC',
  meta: META_EN,
  sections: [
    {
      level: 1,
      title: '1. At a Glance',
      paragraphs: [
        {
          stats: [
            { value: '14 days', text: 'to return an unused product' },
            { value: '30 days', text: 'to report damage or a defect' },
            { value: '7 business days', text: 'at most to send your refund' },
          ],
        },
        '• If you change your mind: You have 14 days from delivery to return an unused product and get its full price back.',
        '• If we have not shipped yet: You can cancel for free. We refund everything, including shipping.',
        '• If it arrives damaged, defective or wrong: We replace it or refund everything, and we pay for the return.',
        '• Restocking fee: None.',
        '• When we send your refund: Within 7 business days after your return reaches us, to your original payment method.',
      ],
    },
    {
      level: 1,
      title: '2. What This Policy Covers',
      paragraphs: [
        'This policy applies to the physical NFC products you buy from APV Business Solutions LLC (“APV,” “we”) on apvsolutions.tech: NFC cards, bracelets, keychains and kits.',
        'If you bought from an authorized APV reseller, please contact that seller first. If you cannot reach them, write to us and we will help you.',
        'Subscriptions and software services are covered by our Terms of Service, not by this policy.',
      ],
    },
    {
      level: 1,
      title: '3. Canceling Before We Ship',
      paragraphs: [
        'You can cancel an order for free until we hand it to the carrier. Email us your order number and we will refund everything you paid, including shipping, within 7 business days.',
        'Products printed with your own design can be canceled until we start printing them.',
        'Once the package is on its way, the order can no longer be canceled, but you can return it as explained in section 4.',
      ],
    },
    {
      level: 1,
      title: '4. If You Change Your Mind',
      paragraphs: [
        'You have 14 calendar days from the day you receive your order to ask for a return. You do not have to give a reason. The product must be:',
        '• Unused: In the same condition in which you received it.',
        '• Complete: In its original packaging, with everything that came with it.',
        '• Identified: With your order number, confirmation email or payment receipt. If you have none of these, we will look for the order using your email address. If we cannot find the purchase, we cannot issue a refund.',
        'Trying it is fine: opening the package, tapping the product with a phone and filling in your digital profile do not count as use.',
        'Discounted products follow the same rules. We refund the price you actually paid.',
      ],
    },
    {
      level: 1,
      title: '5. Products We Cannot Take Back',
      paragraphs: [
        'Products printed with your name, logo or design are made only for you, so we cannot accept them back if you change your mind. If they arrive damaged, defective or different from the design you approved, section 6 applies.',
        'Programming the NFC link and creating your digital profile do not turn a standard product into a custom one.',
        'We also cannot take back products damaged after delivery by misuse, such as cuts, bending or heat.',
      ],
    },
    {
      level: 1,
      title: '6. Damaged, Defective or Wrong Products',
      paragraphs: [
        'Tell us within 30 calendar days of delivery and include a photo or a short video of the problem. You choose between a free replacement and a full refund, including the shipping you paid. We pay for the return.',
        'If more than 30 days have passed, write to us anyway. This policy does not limit the warranty rights the law gives you.',
        'A mistake in your profile information does not require a return. You can log in and correct it at any time, free of charge.',
      ],
    },
    {
      level: 1,
      title: '7. Shipping Times, Delays and Lost Packages',
      paragraphs: [
        'We ship within the time shown at checkout. If no time is shown, we ship within 30 days after receiving your complete order and payment.',
        'If we cannot ship on time, we will write to you before that deadline with the new date, and you can accept it or cancel for a full refund. If the new date is more than 30 days after the original one, or we cannot give you a date, we will cancel and refund the order unless you tell us you prefer to wait.',
        'If your order has not arrived 30 days after we shipped it, tell us. We will send it again or refund you in full.',
        'If a package comes back to us because the address was wrong or nobody collected it, you can pay for a new shipment or receive a refund of the products without the original shipping cost.',
      ],
    },
    {
      level: 1,
      title: '8. Who Pays for Shipping',
      paragraphs: [
        {
          head: ['Situation', 'What you get back', 'Original shipping', 'Return shipping'],
          rows: [
            ['You cancel before we ship', 'Full refund', 'Refunded', 'None'],
            ['You change your mind (14 days)', 'Price of the product', 'Not refunded', 'You pay'],
            ['Damaged, defective or wrong', 'Replacement or full refund', 'Refunded', 'APV pays'],
            ['It never arrived', 'New shipment or full refund', 'Refunded', 'None'],
          ],
        },
        'If the law of your state or country requires us to refund the original shipping or to pay for the return, we will. See section 13.',
      ],
    },
    {
      level: 1,
      title: '9. How to Request a Return',
      paragraphs: [
        {
          steps: [
            'Email info@apvsolutions.tech with your name, your order number, the product, and whether you want a refund or an exchange. Add a photo if it is damaged or defective.',
            'We answer within 2 business days with the return address and instructions. Please do not ship anything before then.',
            'Ship the product within 14 calendar days of our answer and keep the tracking number.',
            'When it reaches us, we check it and issue your refund or exchange.',
          ],
        },
      ],
    },
    {
      level: 1,
      title: '10. How and When You Get Your Money',
      paragraphs: [
        'We send the refund to your original payment method within 7 business days after we receive the return, including the sales tax on the amount refunded. Your bank may take another 5 to 10 business days to show it.',
        'If that payment method is no longer available, we will agree on another one with you. We do not replace refunds with store credit unless you ask for it.',
        'If we cannot approve a return, we will explain the reason in writing. You can ask us to send the product back to you and pay only for that shipment.',
      ],
    },
    {
      level: 1,
      title: '11. Exchanges and Kits',
      paragraphs: [
        'Within the same 14 days you can exchange an unused product for another one. If the new one costs more, you pay the difference. If it costs less, we refund it. You pay for shipping both ways.',
        'To get the full price of a Kit back, return all of its products. If you keep some of them, we subtract from the refund the individual price each one had in our store on the day you bought the Kit.',
      ],
    },
    {
      level: 1,
      title: '12. Your Digital Profile After a Return',
      paragraphs: [
        'Your order comes with a digital profile that has its own NFC link. When we refund the whole order, we turn that link off, and you can ask us to delete the information in the profile. If you keep at least one product from the order, your profile stays active.',
        'Our Privacy Policy explains how we handle your information.',
      ],
    },
    {
      level: 1,
      title: '13. Orders Outside the United States',
      paragraphs: [
        'When we ship to one of these countries, the 14 days in section 4 already cover the period its law gives you to withdraw from an online purchase:',
        '• Argentina: 10 calendar days from delivery (Law 24.240, article 34). In this case, APV pays for the return.',
        '• Brazil: 7 days from delivery (Law 8.078 of 1990, article 49).',
        '• Chile: 10 days from delivery (Law 19.496, article 3 bis).',
        '• Colombia: 5 business days from delivery (Law 1480 of 2011, article 47).',
        '• Mexico: 5 business days from delivery (Federal Consumer Protection Law, article 56).',
        'If you use one of these rights within its legal period, we refund everything you paid for the order, including the original shipping.',
        'Import duties and taxes are paid to the authorities of your country, so we cannot refund them.',
      ],
    },
    {
      level: 1,
      title: '14. Your Legal Rights',
      paragraphs: [
        'This is our written refund policy for the purposes of section 501.142 of the Florida Statutes, section 1723 of the California Civil Code and section 218-a of the New York General Business Law. It also follows the Federal Trade Commission rule on Internet orders (16 CFR Part 435).',
        'Nothing in this policy limits the rights that the consumer laws of your state or country give you, including implied warranties. If those laws give you more, they apply.',
        'This policy complements our Terms of Service. If the two differ on the return of a physical product, this policy applies.',
        'You can ask us for a free written copy of this policy at any time.',
      ],
    },
    {
      level: 1,
      title: '15. Changes to This Policy',
      paragraphs: [
        'We may update this policy. The version that applies to your order is the one published on the day you bought.',
      ],
    },
    {
      level: 1,
      title: '16. Contact Information',
      paragraphs: [
        'For returns, refunds or questions about this policy, please contact us:',
        'APV Business Solutions LLC',
        'Tampa, Florida, United States',
        'Email: info@apvsolutions.tech',
        'Phone and WhatsApp: +1 (863) 441-1687',
        'Website: apvsolutions.tech',
      ],
    },
  ],
};

const RETURNS_ES = {
  title: 'Política de Devoluciones y Reembolsos',
  subtitle: 'APV Business Solutions LLC',
  meta: META_ES,
  sections: [
    {
      level: 1,
      title: '1. En Resumen',
      paragraphs: [
        {
          stats: [
            { value: '14 días', text: 'para devolver un producto sin usar' },
            { value: '30 días', text: 'para avisar de un daño o defecto' },
            { value: '7 días hábiles', text: 'como máximo para enviar su reembolso' },
          ],
        },
        '• Si cambia de opinión: Tiene 14 días desde la entrega para devolver un producto sin usar y recuperar su precio completo.',
        '• Si todavía no lo hemos enviado: Puede cancelar gratis. Le devolvemos todo, incluido el envío.',
        '• Si llega dañado, defectuoso o equivocado: Lo cambiamos o le devolvemos todo, y nosotros pagamos la devolución.',
        '• Cargo por reposición: Ninguno.',
        '• Cuándo enviamos su reembolso: En un máximo de 7 días hábiles desde que recibimos la devolución, por el mismo medio de pago.',
      ],
    },
    {
      level: 1,
      title: '2. Qué Cubre Esta Política',
      paragraphs: [
        'Esta política se aplica a los productos físicos NFC que usted compra a APV Business Solutions LLC (“APV”, “nosotros”) en apvsolutions.tech: tarjetas, manillas, llaveros y kits NFC.',
        'Si compró a un vendedor autorizado de APV, contacte primero a ese vendedor. Si no logra comunicarse con él, escríbanos y le ayudaremos.',
        'Las suscripciones y los servicios de software se rigen por nuestros Términos de Servicio, no por esta política.',
      ],
    },
    {
      level: 1,
      title: '3. Cancelación Antes del Envío',
      paragraphs: [
        'Puede cancelar un pedido gratis hasta que lo entreguemos a la empresa de transporte. Envíenos por correo su número de pedido y le devolveremos todo lo que pagó, incluido el envío, en un máximo de 7 días hábiles.',
        'Los productos impresos con su propio diseño se pueden cancelar hasta que empecemos a imprimirlos.',
        'Cuando el paquete ya va en camino, el pedido no se puede cancelar, pero sí puede devolverlo como se explica en la sección 4.',
      ],
    },
    {
      level: 1,
      title: '4. Si Cambia de Opinión',
      paragraphs: [
        'Tiene 14 días calendario desde el día en que recibe su pedido para solicitar la devolución. No tiene que dar una razón. El producto debe estar:',
        '• Sin usar: En las mismas condiciones en que lo recibió.',
        '• Completo: En su empaque original, con todo lo que venía incluido.',
        '• Identificado: Con su número de pedido, correo de confirmación o recibo de pago. Si no tiene ninguno, buscaremos el pedido con su correo electrónico. Si no encontramos la compra, no podemos hacer el reembolso.',
        'Puede probarlo: abrir el paquete, acercar el producto a un teléfono y completar su perfil digital no cuentan como uso.',
        'Los productos con descuento siguen las mismas reglas. Le devolvemos el precio que realmente pagó.',
      ],
    },
    {
      level: 1,
      title: '5. Productos Que No Podemos Recibir de Vuelta',
      paragraphs: [
        'Los productos impresos con su nombre, logo o diseño se fabrican solo para usted, por eso no podemos recibirlos de vuelta si cambia de opinión. Si llegan dañados, defectuosos o distintos al diseño que aprobó, se aplica la sección 6.',
        'Programar el enlace NFC y crear su perfil digital no convierten un producto estándar en uno personalizado.',
        'Tampoco podemos recibir productos dañados después de la entrega por mal uso, como cortes, dobleces o calor.',
      ],
    },
    {
      level: 1,
      title: '6. Productos Dañados, Defectuosos o Equivocados',
      paragraphs: [
        'Avísenos dentro de los 30 días calendario siguientes a la entrega e incluya una foto o un video corto del problema. Usted elige entre un reemplazo gratis y el reembolso completo, incluido el envío que pagó. Nosotros pagamos la devolución.',
        'Si ya pasaron más de 30 días, escríbanos de todos modos. Esta política no limita los derechos de garantía que le da la ley.',
        'Un error en la información de su perfil no requiere una devolución. Puede iniciar sesión y corregirlo cuando quiera, sin costo.',
      ],
    },
    {
      level: 1,
      title: '7. Tiempos de Envío, Retrasos y Paquetes Perdidos',
      paragraphs: [
        'Enviamos dentro del plazo que se muestra al pagar. Si no se muestra ninguno, enviamos dentro de los 30 días siguientes a recibir su pedido completo y el pago.',
        'Si no podemos enviar a tiempo, le escribiremos antes de que venza ese plazo con la nueva fecha, y usted podrá aceptarla o cancelar con reembolso completo. Si la nueva fecha supera en más de 30 días la original, o no podemos darle una fecha, cancelaremos el pedido y le devolveremos el dinero, salvo que nos diga que prefiere esperar.',
        'Si su pedido no ha llegado 30 días después de que lo enviamos, avísenos. Se lo enviaremos de nuevo o le devolveremos todo el dinero.',
        'Si un paquete regresa porque la dirección era incorrecta o nadie lo recogió, puede pagar un nuevo envío o recibir el reembolso de los productos sin el costo del envío original.',
      ],
    },
    {
      level: 1,
      title: '8. Quién Paga el Envío',
      paragraphs: [
        {
          head: ['Situación', 'Qué recibe', 'Envío original', 'Envío de devolución'],
          rows: [
            ['Cancela antes del envío', 'Reembolso completo', 'Se devuelve', 'No hay'],
            ['Cambia de opinión (14 días)', 'Precio del producto', 'No se devuelve', 'Lo paga usted'],
            ['Dañado, defectuoso o equivocado', 'Reemplazo o reembolso completo', 'Se devuelve', 'Lo paga APV'],
            ['Nunca llegó', 'Nuevo envío o reembolso completo', 'Se devuelve', 'No hay'],
          ],
        },
        'Si la ley de su estado o país nos obliga a devolver el envío original o a pagar la devolución, lo haremos. Vea la sección 13.',
      ],
    },
    {
      level: 1,
      title: '9. Cómo Solicitar una Devolución',
      paragraphs: [
        {
          steps: [
            'Escriba a info@apvsolutions.tech con su nombre, su número de pedido, el producto y si desea reembolso o cambio. Agregue una foto si está dañado o defectuoso.',
            'Le respondemos en un máximo de 2 días hábiles con la dirección y las instrucciones. Por favor, no envíe nada antes.',
            'Envíe el producto dentro de los 14 días calendario siguientes a nuestra respuesta y guarde el número de rastreo.',
            'Cuando lo recibimos, lo revisamos y hacemos el reembolso o el cambio.',
          ],
        },
      ],
    },
    {
      level: 1,
      title: '10. Cómo y Cuándo Recibe Su Dinero',
      paragraphs: [
        'Enviamos el reembolso al mismo medio de pago que usó, en un máximo de 7 días hábiles desde que recibimos la devolución, incluido el impuesto de venta sobre el monto devuelto. Su banco puede tardar entre 5 y 10 días hábiles más en mostrarlo.',
        'Si ese medio de pago ya no está disponible, acordaremos otro con usted. No reemplazamos el reembolso por crédito en la tienda, salvo que usted lo pida.',
        'Si no podemos aprobar una devolución, le explicaremos la razón por escrito. Puede pedirnos que le enviemos el producto de vuelta y pagar solo ese envío.',
      ],
    },
    {
      level: 1,
      title: '11. Cambios y Kits',
      paragraphs: [
        'Dentro de los mismos 14 días puede cambiar un producto sin usar por otro. Si el nuevo cuesta más, paga la diferencia. Si cuesta menos, se la devolvemos. El envío de ida y vuelta lo paga usted.',
        'Para recuperar el precio completo de un Kit, devuelva todos sus productos. Si se queda con alguno, restamos del reembolso el precio individual que tenía en nuestra tienda el día en que compró el Kit.',
      ],
    },
    {
      level: 1,
      title: '12. Su Perfil Digital Después de una Devolución',
      paragraphs: [
        'Su pedido incluye un perfil digital con su propio enlace NFC. Cuando devolvemos el dinero de todo el pedido, desactivamos ese enlace, y puede pedirnos que eliminemos la información del perfil. Si conserva al menos un producto del pedido, su perfil sigue activo.',
        'Nuestra Política de Privacidad explica cómo manejamos su información.',
      ],
    },
    {
      level: 1,
      title: '13. Pedidos Fuera de Estados Unidos',
      paragraphs: [
        'Cuando enviamos a uno de estos países, los 14 días de la sección 4 ya cubren el plazo que su ley le da para arrepentirse de una compra por internet:',
        '• Argentina: 10 días corridos desde la entrega (Ley 24.240, artículo 34). En este caso, APV paga la devolución.',
        '• Brasil: 7 días desde la entrega (Ley 8.078 de 1990, artículo 49).',
        '• Chile: 10 días desde la entrega (Ley 19.496, artículo 3 bis).',
        '• Colombia: 5 días hábiles desde la entrega (Ley 1480 de 2011, artículo 47).',
        '• México: 5 días hábiles desde la entrega (Ley Federal de Protección al Consumidor, artículo 56).',
        'Si usa uno de estos derechos dentro de su plazo legal, le devolvemos todo lo que pagó por el pedido, incluido el envío original.',
        'Los aranceles e impuestos de importación se pagan a las autoridades de su país, por eso no podemos devolverlos.',
      ],
    },
    {
      level: 1,
      title: '14. Sus Derechos Legales',
      paragraphs: [
        'Esta es nuestra política de reembolso por escrito para los efectos de la sección 501.142 de los Estatutos de Florida, la sección 1723 del Código Civil de California y la sección 218-a de la Ley General de Negocios de Nueva York. También sigue la regla de la Comisión Federal de Comercio sobre pedidos por internet (16 CFR Parte 435).',
        'Nada en esta política limita los derechos que le dan las leyes de protección al consumidor de su estado o país, incluidas las garantías implícitas. Si esas leyes le dan más, se aplican ellas.',
        'Esta política complementa nuestros Términos de Servicio. Si difieren sobre la devolución de un producto físico, se aplica esta política.',
        'Puede pedirnos una copia escrita y gratuita de esta política en cualquier momento.',
      ],
    },
    {
      level: 1,
      title: '15. Cambios en Esta Política',
      paragraphs: [
        'Podemos actualizar esta política. La versión que se aplica a su pedido es la publicada el día de su compra.',
      ],
    },
    {
      level: 1,
      title: '16. Información de Contacto',
      paragraphs: [
        'Para devoluciones, reembolsos o preguntas sobre esta política, contáctenos:',
        'APV Business Solutions LLC',
        'Tampa, Florida, Estados Unidos',
        'Correo: info@apvsolutions.tech',
        'Teléfono y WhatsApp: +1 (863) 441-1687',
        'Sitio web: apvsolutions.tech',
      ],
    },
  ],
};

export const RETURNS = { en: RETURNS_EN, es: RETURNS_ES };

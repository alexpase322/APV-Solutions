import { APP_LINKS, SHOP_PATH } from '../lib/site';
import { Button } from '../ui/Button';
import { CtaBand } from '../ui/PageBlocks';
import { Seo } from '../ui/primitives';
import { Audience } from '../nfc/Audience';
import { CardDemo } from '../nfc/CardDemo';
import { NFC_CTA, NFC_SEO } from '../nfc/content';
import { Faq } from '../nfc/Faq';
import { Features } from '../nfc/Features';
import { HowItWorks } from '../nfc/HowItWorks';
import { NfcHero } from '../nfc/NfcHero';
import '../nfc/nfc.css';

/** /nfc — APV NFC digital business cards. All profile data shown in the mockups is sample data. */
export default function NfcPage() {
  return (
    <>
      <Seo title={NFC_SEO.title} description={NFC_SEO.description} path={NFC_SEO.path} />
      <NfcHero />
      <CardDemo />
      <HowItWorks />
      <Features />
      <Audience />
      <Faq />
      <CtaBand
        eyebrow={NFC_CTA.eyebrow}
        title={NFC_CTA.title}
        description={NFC_CTA.description}
        actions={
          <>
            <Button to={SHOP_PATH} size="lg">
              Shop NFC products
            </Button>
            <Button to={APP_LINKS.login} variant="secondary" size="lg">
              Log in
            </Button>
          </>
        }
      />
    </>
  );
}

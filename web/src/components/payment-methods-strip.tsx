import type { KmerLocale } from '@/lib/locales'
import { Column, Grid } from '@/carbon'
import { homeCopy, type HomeCopy } from '@/lib/home-i18n'

const paymentMethodsAlt = [
  'Airtel',
  'Alipay',
  'American Express',
  'Apple Pay',
  'Bitcoin',
  'Celtiis Cash',
  'Diners Club',
  'Discover',
  'Google Pay',
  'Halopesa',
  'JCB',
  'Mastercard',
  'Moov',
  'MTN MoMo',
  'Orange Money',
  'PayPal',
  'UnionPay',
  'Visa',
  'Vodacom',
  'Wave',
].join(', ')

const securePaymentIntro: Record<KmerLocale, string> = {
  en: 'Pay from any country, in any currency.',
  fr: 'Payez depuis n’importe quel pays, dans n’importe quelle devise.',
  es: 'Paga desde cualquier país, en cualquier moneda.',
  pt: 'Pague a partir de qualquer país, em qualquer moeda.',
  de: 'Bezahlen Sie aus jedem Land, in jeder Währung.',
  'zh-Hans': '可从任何国家、以任何货币付款。', 'zh-Hant': '可從任何國家、以任何貨幣付款。',
  ar: 'ادفع من أي بلد وبأي عملة.',
  hi: 'किसी भी देश से, किसी भी मुद्रा में भुगतान करें।', pa: 'ਕਿਸੇ ਵੀ ਦੇਸ਼ ਤੋਂ, ਕਿਸੇ ਵੀ ਮੁਦਰਾ ਵਿੱਚ ਭੁਗਤਾਨ ਕਰੋ.', gu: 'કોઈપણ દેશમાંથી, કોઈપણ ચલણમાં ચુકવણી કરો.', mr: 'कोणत्याही देशातून, कोणत्याही चलनात पेमेंट करा.', te: 'ఏ దేశం నుంచైనా, ఏ కరెన్సీలోనైనా చెల్లించండి.', ta: 'எந்த நாட்டிலிருந்தும், எந்த நாணயத்திலும் கட்டணம் செலுத்துங்கள்.',
  bn: 'যেকোনো দেশ থেকে, যেকোনো মুদ্রায় পেমেন্ট করুন।',
  id: 'Bayar dari negara mana pun, dengan mata uang apa pun.',
  ja: 'どの国からでも、どの通貨でもお支払いいただけます。',
  ru: 'Оплачивайте из любой страны в любой валюте.',
  it: 'Paga da qualsiasi Paese, in qualsiasi valuta.',
  ko: '어느 국가에서든, 어떤 통화로든 결제하세요.',
  tr: 'Her ülkeden, her para biriminde ödeme yapın.',
  vi: 'Thanh toán từ bất kỳ quốc gia nào, bằng bất kỳ loại tiền tệ nào.',
  ur: 'کسی بھی ملک سے، کسی بھی کرنسی میں ادائیگی کریں۔',
  nl: 'Betaal vanuit elk land, in elke valuta.',
  pl: 'Płać z dowolnego kraju, w dowolnej walucie.',
  fa: 'از هر کشوری و با هر ارزی پرداخت کنید.',
}

export function PaymentMethodsStrip(props: { copy?: HomeCopy; locale?: KmerLocale }) {
  const copy = () => props.copy ?? homeCopy('en')
  return (
    <section data-kh-zone="payment-methods" class="payment-methods" aria-labelledby="payment-methods-title">
      <Grid>
        <Column sm={4} md={8} lg={4}>
          <h2 id="payment-methods-title" class="payment-methods__title">{copy().paymentOptions}</h2>
          <p class="payment-methods__intro">{securePaymentIntro[props.locale ?? 'en']}</p>
        </Column>
        <Column sm={4} md={8} lg={12}>
          <div class="payment-methods__logos" role="img" aria-label={paymentMethodsAlt}>
            <img src="/payment-logos/payment-methods-all.webp" alt="" aria-hidden="true" width={334} height={62} />
          </div>
        </Column>
      </Grid>
    </section>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Cake,
  MagnifyingGlass,
  Minus,
  Plus,
  ShoppingBag,
  Trash,
  Cookie,
  X,
  Check,
  MapPin,
  Truck,
  Clock,
  Leaf,
  Heart,
  ArrowRight,
  ArrowLeft,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n.ts'

type Flavor = 'blueberry' | 'apple' | 'cherry' | 'mixed'
type Mode = 'whole' | 'slice'

const FLAVORS: Record<Flavor, { price: number; filling: string; fillingDark: string; fruit: string[]; crust: string }> = {
  blueberry: { price: 42, filling: '#4c1d95', fillingDark: '#3b1478', fruit: ['#6d28d9', '#7c3aed', '#8b5cf6', '#5b21b6'], crust: '#d9a441' },
  apple: { price: 38, filling: '#d97706', fillingDark: '#b45309', fruit: ['#f59e0b', '#fbbf24', '#ea580c', '#fde68a'], crust: '#d9a441' },
  cherry: { price: 44, filling: '#9f1239', fillingDark: '#881337', fruit: ['#e11d48', '#be123c', '#fb7185', '#7f1d2e'], crust: '#d9a441' },
  mixed: { price: 46, filling: '#7e22ce', fillingDark: '#6b21a8', fruit: ['#6d28d9', '#e11d48', '#1f2937', '#db2777'], crust: '#d9a441' },
}

const SLICE_PRICE = 7
const DELIVERY_FEE = 4
const FLAVOR_ORDER: Flavor[] = ['blueberry', 'apple', 'cherry', 'mixed']

const flavorKey: Record<Flavor, string> = {
  blueberry: 'flavorBlueberry',
  apple: 'flavorApple',
  cherry: 'flavorCherry',
  mixed: 'flavorMixed',
}
const flavorDescKey: Record<Flavor, string> = {
  blueberry: 'flavorDescBlueberry',
  apple: 'flavorDescApple',
  cherry: 'flavorDescCherry',
  mixed: 'flavorDescMixed',
}

type Bake = { id: string; nameKey: string; descKey: string; price: number; filling: string; fruit: string }
const BAKES: Bake[] = [
  { id: 'mini-blueberry', nameKey: 'bake1Name', descKey: 'bake1Desc', price: 9, filling: '#4c1d95', fruit: '#7c3aed' },
  { id: 'apple-tart', nameKey: 'bake2Name', descKey: 'bake2Desc', price: 8, filling: '#d97706', fruit: '#f59e0b' },
  { id: 'cherry-galette', nameKey: 'bake3Name', descKey: 'bake3Desc', price: 11, filling: '#9f1239', fruit: '#e11d48' },
  { id: 'lemon-meringue', nameKey: 'bake4Name', descKey: 'bake4Desc', price: 12, filling: '#facc15', fruit: '#fef3c7' },
  { id: 'berry-tartlets', nameKey: 'bake5Name', descKey: 'bake5Desc', price: 10, filling: '#7e22ce', fruit: '#db2777' },
  { id: 'plum-crumble', nameKey: 'bake6Name', descKey: 'bake6Desc', price: 9, filling: '#7c2d12', fruit: '#a855f7' },
]

type CartItem = { key: string; price: number; qty: number; kind: 'pie' | 'bake'; flavor?: Flavor; mode?: Mode; bakeId?: string }

const CART_KEY = 'crosta-cart'
const euro = (n: number) => `€${n.toFixed(2)}`

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.price === 'number' && i.qty > 0) : []
  } catch {
    return []
  }
}

function PieVisual({ flavor, slice, size = 320 }: { flavor: Flavor; slice: boolean; size?: number }) {
  const f = FLAVORS[flavor]
  const dots: [number, number][] = [
    [150, 105], [205, 130], [120, 165], [185, 185], [235, 165], [150, 220], [205, 235], [120, 110], [235, 110],
  ]
  return (
    <svg viewBox="0 0 320 320" width={size} height={size} className="pie-transition float-slow mx-auto block max-w-full" role="img" aria-label="Fruit pie">
      <ellipse cx="160" cy="282" rx="118" ry="14" fill="#00000018" />
      <ellipse cx="160" cy="272" rx="138" ry="20" fill="#f3e5c8" stroke="#e0c896" strokeWidth="2" />
      <circle cx="160" cy="160" r="128" fill={f.crust} />
      <circle cx="160" cy="160" r="128" fill="none" stroke="#b57f22" strokeWidth="3" strokeDasharray="10 7" />
      <circle cx="160" cy="160" r="108" fill={f.filling} />
      <circle cx="160" cy="160" r="108" fill="none" stroke={f.fillingDark} strokeWidth="3" />
      {dots.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="13" fill={f.fruit[i % f.fruit.length]} />
          <circle cx={x - 4} cy={y - 4} r="4" fill="#ffffff55" />
        </g>
      ))}
      <circle cx="160" cy="160" r="34" fill={f.fillingDark} opacity="0.55" />
      <circle cx="160" cy="160" r="34" fill="none" stroke="#ffffff44" strokeWidth="2" strokeDasharray="6 6" />
      {slice && (
        <g>
          <path d="M160 160 L 252 96 A 128 128 0 0 1 282 190 Z" fill={f.filling} stroke="#fff" strokeWidth="4" opacity="0.95" transform="translate(10,-8)" />
          <circle cx="252" cy="130" r="10" fill={f.fruit[0]} transform="translate(10,-8)" />
          <circle cx="272" cy="168" r="10" fill={f.fruit[1]} transform="translate(10,-8)" />
        </g>
      )}
      <g className="steam" stroke="#8a6d3b" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.6">
        <path d="M140 52 q6 -12 0 -24" />
        <path d="M165 46 q-6 -12 0 -24" />
        <path d="M190 52 q6 -12 0 -24" />
      </g>
    </svg>
  )
}

function MiniVisual({ bake }: { bake: Bake }) {
  return (
    <svg viewBox="0 0 200 120" className="pie-transition h-28 w-full" role="img" aria-label="Bake">
      <ellipse cx="100" cy="102" rx="82" ry="9" fill="#00000014" />
      <ellipse cx="100" cy="96" rx="88" ry="12" fill="#f3e5c8" stroke="#e0c896" strokeWidth="2" />
      <circle cx="100" cy="62" r="52" fill="#d9a441" />
      <circle cx="100" cy="62" r="52" fill="none" stroke="#b57f22" strokeWidth="2" strokeDasharray="8 6" />
      <circle cx="100" cy="62" r="42" fill={bake.filling} />
      {[
        [80, 48], [118, 52], [100, 78], [84, 78], [122, 76],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="8" fill={bake.fruit} stroke="#ffffff66" strokeWidth="1.5" />
      ))}
    </svg>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [flavor, setFlavor] = useState<Flavor>('blueberry')
  const [mode, setMode] = useState<Mode>('whole')
  const [qty, setQty] = useState(1)
  const [cart, setCart] = useState<CartItem[]>(() => loadCart())
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [step, setStep] = useState<'cart' | 'form' | 'done'>('cart')
  const [search, setSearch] = useState('')
  const [addedId, setAddedId] = useState<string | null>(null)
  const [badgePop, setBadgePop] = useState(0)
  const [orderType, setOrderType] = useState<'pickup' | 'delivery'>('pickup')
  const [form, setForm] = useState({ name: '', email: '', address: '', city: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [orderNo, setOrderNo] = useState('')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('crosta-lang', lang)
    } catch {
      // ignore
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // ignore
    }
  }, [cart])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const unitPrice = mode === 'whole' ? FLAVORS[flavor].price : SLICE_PRICE
  const builderTotal = unitPrice * qty
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const deliveryFee = orderType === 'delivery' && subtotal > 0 ? DELIVERY_FEE : 0
  const grandTotal = subtotal + deliveryFee

  const filteredBakes = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return BAKES
    return BAKES.filter((b) => `${t(b.nameKey)} ${t(b.descKey)}`.toLowerCase().includes(q))
  }, [search, t])

  function flashAdded(id: string) {
    setAddedId(id)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setAddedId(null), 1200)
    setBadgePop((n) => n + 1)
  }

  function addToCart(item: Omit<CartItem, 'qty'>, n = 1) {
    setCart((prev) => {
      const found = prev.find((i) => i.key === item.key)
      if (found) return prev.map((i) => (i.key === item.key ? { ...i, qty: Math.min(99, i.qty + n) } : i))
      return [...prev, { ...item, qty: n }]
    })
    flashAdded(item.key)
  }

  function addPie() {
    addToCart(
      { key: `pie-${flavor}-${mode}`, price: unitPrice, kind: 'pie', flavor, mode },
      qty,
    )
  }

  function setItemQty(key: string, n: number) {
    setCart((prev) =>
      n <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty: Math.min(99, n) } : i)),
    )
  }

  function itemLabel(item: CartItem): string {
    if (item.kind === 'pie' && item.flavor && item.mode) {
      const modeLabel = item.mode === 'whole' ? t('wholePie') : t('slicePrice')
      return `${t(flavorKey[item.flavor])} — ${modeLabel}`
    }
    const bake = BAKES.find((b) => b.id === item.bakeId)
    return bake ? t(bake.nameKey) : item.key
  }

  function validate(): boolean {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = t('errName')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = t('errEmail')
    if (orderType === 'delivery') {
      if (!form.address.trim()) e.address = t('errAddress')
      if (!form.city.trim()) e.city = t('errCity')
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function placeOrder() {
    if (!validate()) return
    setOrderNo(`CR-${Math.floor(100000 + Math.random() * 900000)}`)
    setStep('done')
    setCart([])
  }

  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight

  return (
    <div className="min-h-screen bg-[#faf3e7] text-[#2b1d12]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#e8d9bd] bg-[#faf3e7]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#4c1d95] text-white">
              <Cake size={22} weight="fill" />
            </span>
            <span className="leading-tight">
              <span className="block font-[Fraunces] text-2xl font-bold tracking-tight">Crosta</span>
              <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#8a6d3b]">{t('brandTag')}</span>
            </span>
          </a>
          <nav className="ms-4 hidden items-center gap-5 text-sm font-semibold md:flex">
            <a href="#shop" className="hover:text-[#7c3aed]">{t('navShop')}</a>
            <a href="#bakes" className="hover:text-[#7c3aed]">{t('navBakes')}</a>
            <a href="#story" className="hover:text-[#7c3aed]">{t('navStory')}</a>
          </nav>
          <div className="relative ms-auto flex min-w-0 flex-1 items-center sm:max-w-xs">
            <MagnifyingGlass size={18} className="pointer-events-none absolute start-3 text-[#8a6d3b]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              className="w-full rounded-full border border-[#e0c896] bg-white py-2 ps-9 pe-8 text-sm outline-none placeholder:text-[#a08a68] focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed33]"
            />
            {search && (
              <button onClick={() => setSearch('')} aria-label={t('clearSearch')} className="absolute end-2 rounded-full p-1 text-[#8a6d3b] hover:bg-[#f3e5c8]">
                <X size={16} />
              </button>
            )}
          </div>
          <button
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="rounded-full border border-[#d9a441] bg-white px-3 py-2 text-sm font-bold hover:bg-[#f3e5c8]"
          >
            {lang === 'en' ? 'عربي' : 'EN'}
          </button>
          <button
            onClick={() => { setStep('cart'); setDrawerOpen(true) }}
            className="relative flex items-center gap-2 rounded-full bg-[#2b1d12] px-4 py-2 text-sm font-bold text-white hover:bg-[#4c1d95]"
            aria-label={t('cart')}
          >
            <ShoppingBag size={18} weight="fill" />
            <span className="hidden sm:inline">{t('cart')}</span>
            {cartCount > 0 && (
              <span key={badgePop} className="badge-pop absolute -top-2 -end-2 grid h-6 w-6 place-items-center rounded-full bg-[#e11d48] text-xs font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-2 md:py-16">
          <div className="fade-up">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#ede9fe] px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#4c1d95]">
              <Cake size={14} weight="fill" /> {t('heroEyebrow')}
            </p>
            <h1 className="font-[Fraunces] text-4xl font-bold leading-tight sm:text-5xl">{t('heroTitle')}</h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#6b543a]">{t('heroSub')}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href="#shop" className="inline-flex items-center gap-2 rounded-full bg-[#4c1d95] px-6 py-3 font-bold text-white hover:bg-[#6d28d9]">
                {t('heroCta')} <Arrow size={18} />
              </a>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#d9a441] bg-white px-4 py-3 text-sm font-bold">
                <span className="text-[#e11d48]">{t('pieOfDay')}</span> · {t('flavorBlueberry')} {euro(42)}
              </span>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm font-semibold text-[#6b543a]">
              <span className="flex items-center gap-2"><Clock size={18} className="text-[#7c3aed]" /> {t('storyVal1')}</span>
              <span className="flex items-center gap-2"><Leaf size={18} className="text-[#15803d]" /> {t('storyVal2')}</span>
              <span className="flex items-center gap-2"><Cookie size={18} className="text-[#b45309]" /> {t('storyVal3')}</span>
            </div>
          </div>
          <div className="pie-transition rounded-[2rem] bg-gradient-to-b from-[#f3e5c8] to-[#ede0c0] p-6 shadow-inner">
            <PieVisual flavor={flavor} slice={mode === 'slice'} />
            <p className="text-center text-sm font-bold text-[#6b543a]">
              {t(flavorKey[flavor])} · {mode === 'whole' ? t('wholePie') : t('slicePrice')} · {euro(unitPrice)}
              {mode === 'whole' ? ` · ${t('serves')}` : ''}
            </p>
          </div>
        </section>

        {/* Slice builder */}
        <section id="shop" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-14">
          <div className="rounded-[2rem] border border-[#e8d9bd] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-[Fraunces] text-3xl font-bold">{t('sliceBuilder')}</h2>
            <p className="mt-1 text-sm font-semibold text-[#8a6d3b]">{t('flavorLabel')}</p>

            <div className="mt-5 grid gap-2 sm:grid-cols-4">
              {FLAVOR_ORDER.map((f) => (
                <button
                  key={f}
                  onClick={() => setFlavor(f)}
                  aria-pressed={flavor === f}
                  className={`rounded-2xl border-2 p-4 text-start transition ${
                    flavor === f ? 'border-[#4c1d95] bg-[#f5f3ff] shadow-sm' : 'border-[#e8d9bd] bg-[#fffdf8] hover:border-[#d9a441]'
                  }`}
                >
                  <span className="mb-2 block h-8 w-8 rounded-full border-2 border-white shadow" style={{ background: FLAVORS[f].filling }} />
                  <span className="block font-bold">{t(flavorKey[f])}</span>
                  <span className="block text-sm text-[#6b543a]">{euro(FLAVORS[f].price)} · {t('wholePie')}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-[#8a6d3b]">{t(flavorDescKey[f])}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 grid items-end gap-6 md:grid-cols-3">
              <div>
                <p className="mb-2 text-sm font-bold">{mode === 'whole' ? t('wholePie') : t('slicePrice')}</p>
                <div className="flex overflow-hidden rounded-full border border-[#e0c896] bg-[#fffdf8] text-sm font-bold">
                  <button
                    onClick={() => setMode('whole')}
                    aria-pressed={mode === 'whole'}
                    className={`flex-1 px-4 py-3 ${mode === 'whole' ? 'bg-[#2b1d12] text-white' : 'hover:bg-[#f3e5c8]'}`}
                  >
                    {t('wholePie')} · {euro(FLAVORS[flavor].price)}
                  </button>
                  <button
                    onClick={() => setMode('slice')}
                    aria-pressed={mode === 'slice'}
                    className={`flex-1 px-4 py-3 ${mode === 'slice' ? 'bg-[#2b1d12] text-white' : 'hover:bg-[#f3e5c8]'}`}
                  >
                    {t('bySlice')} · {euro(SLICE_PRICE)} {t('perSlice')}
                  </button>
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-bold">{t('qty')}</p>
                <div className="flex items-center gap-3">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="grid h-11 w-11 place-items-center rounded-full border border-[#e0c896] bg-white hover:bg-[#f3e5c8]">
                    <Minus size={18} weight="bold" />
                  </button>
                  <span className="w-10 text-center text-xl font-extrabold" aria-live="polite">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(12, q + 1))} aria-label="Increase quantity" className="grid h-11 w-11 place-items-center rounded-full border border-[#e0c896] bg-white hover:bg-[#f3e5c8]">
                    <Plus size={18} weight="bold" />
                  </button>
                  <span className="text-sm font-semibold text-[#8a6d3b]">
                    {qty} × {euro(unitPrice)}
                  </span>
                </div>
              </div>
              <div className="rounded-2xl bg-[#faf3e7] p-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{t('total')}</span>
                  <span className="font-[Fraunces] text-3xl font-bold text-[#4c1d95]">{euro(builderTotal)}</span>
                </div>
                <button
                  onClick={addPie}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#e11d48] px-5 py-3 font-bold text-white hover:bg-[#be123c]"
                >
                  {addedId === `pie-${flavor}-${mode}` ? (
                    <><Check size={18} weight="bold" /> {t('added')}</>
                  ) : (
                    <><ShoppingBag size={18} weight="fill" /> {t('addToCart')}</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Other bakes */}
        <section id="bakes" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-[Fraunces] text-3xl font-bold">{t('bakesTitle')}</h2>
              <p className="mt-1 text-[#6b543a]">{t('bakesSub')}</p>
            </div>
            {search.trim() && (
              <span className="rounded-full bg-[#ede9fe] px-3 py-1 text-xs font-bold text-[#4c1d95]">
                {filteredBakes.length} {t('searchResults')}
              </span>
            )}
          </div>
          {filteredBakes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#d9a441] bg-white p-10 text-center">
              <p className="font-bold">{t('noResults')}</p>
              <button onClick={() => setSearch('')} className="mt-3 rounded-full bg-[#2b1d12] px-5 py-2 text-sm font-bold text-white">
                {t('clearSearch')}
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredBakes.map((bake) => (
                <article key={bake.id} className="fade-up overflow-hidden rounded-3xl border border-[#e8d9bd] bg-white shadow-sm">
                  <div className="bg-[#faf3e7] px-4 pt-4"><MiniVisual bake={bake} /></div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-[Fraunces] text-xl font-bold">{t(bake.nameKey)}</h3>
                      <span className="shrink-0 rounded-full bg-[#ede9fe] px-3 py-1 text-sm font-extrabold text-[#4c1d95]">{euro(bake.price)}</span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#6b543a]">{t(bake.descKey)}</p>
                    <button
                      onClick={() => addToCart({ key: `bake-${bake.id}`, price: bake.price, kind: 'bake', bakeId: bake.id })}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#2b1d12] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#4c1d95]"
                    >
                      {addedId === `bake-${bake.id}` ? (
                        <><Check size={16} weight="bold" /> {t('added')}</>
                      ) : (
                        <><ShoppingBag size={16} weight="fill" /> {t('addToCart')} · {euro(bake.price)}</>
                      )}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Story */}
        <section id="story" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16">
          <div className="grid gap-8 rounded-[2rem] bg-[#2b1d12] p-8 text-[#faf3e7] md:grid-cols-5 sm:p-10">
            <div className="md:col-span-2">
              <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#d9a441]">
                <Heart size={14} weight="fill" /> {t('navStory')}
              </p>
              <h2 className="font-[Fraunces] text-3xl font-bold">{t('storyTitle')}</h2>
              <p className="mt-4 leading-relaxed text-[#e8d9bd]">{t('storyBody')}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 md:col-span-3">
              {[
                { icon: Clock, k: 'storyVal1', b: 'storyVal1Body' },
                { icon: Leaf, k: 'storyVal2', b: 'storyVal2Body' },
                { icon: Cookie, k: 'storyVal3', b: 'storyVal3Body' },
              ].map(({ icon: Icon, k, b }) => (
                <div key={k} className="rounded-2xl bg-[#3d2b1c] p-5">
                  <Icon size={24} className="text-[#d9a441]" />
                  <h3 className="mt-3 font-bold">{t(k)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#e8d9bd]">{t(b)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e8d9bd] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm leading-relaxed text-[#6b543a]">
          <p className="flex items-center gap-2 font-[Fraunces] text-xl font-bold text-[#2b1d12]">
            <Cake size={20} weight="fill" className="text-[#4c1d95]" /> Crosta
            <span className="rounded-full bg-[#ede9fe] px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#4c1d95]">{t('demo')}</span>
          </p>
          <p className="mt-2">{t('footerNote')}</p>
          <p className="mt-1">{t('footerRights')}</p>
          <p className="mt-1">{t('footerSource')}</p>
        </div>
      </footer>

      {/* Cart drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t('cartTitle')}>
          <button aria-label={t('close')} onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-black/45" />
          <aside className="drawer-slide absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-[#fffdf8] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e8d9bd] px-5 py-4">
              <h2 className="font-[Fraunces] text-2xl font-bold">
                {step === 'form' ? t('checkoutTitle') : step === 'done' ? t('orderThanks') : t('cartTitle')}
              </h2>
              <button onClick={() => setDrawerOpen(false)} aria-label={t('close')} className="rounded-full p-2 hover:bg-[#f3e5c8]">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {step === 'done' ? (
                <div className="py-8 text-center">
                  <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#dcfce7] text-[#15803d]">
                    <Check size={32} weight="bold" />
                  </span>
                  <p className="mt-4 font-bold">{t('orderThanks')}</p>
                  <p className="mt-2 text-sm text-[#6b543a]">
                    {t('orderNumber')}: <span className="font-extrabold text-[#4c1d95]">{orderNo}</span>
                  </p>
                  <p className="mt-1 text-xs text-[#8a6d3b]">{t('checkoutNote')}</p>
                  <button
                    onClick={() => { setDrawerOpen(false); setStep('cart') }}
                    className="mt-6 rounded-full bg-[#2b1d12] px-6 py-3 text-sm font-bold text-white"
                  >
                    {t('continueShopping')}
                  </button>
                </div>
              ) : step === 'form' ? (
                <form
                  onSubmit={(e) => { e.preventDefault(); placeOrder() }}
                  className="space-y-4"
                  noValidate
                >
                  <div>
                    <p className="mb-2 text-sm font-bold">{t('orderType')}</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setOrderType('pickup')}
                        aria-pressed={orderType === 'pickup'}
                        className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-3 py-3 text-sm font-bold ${orderType === 'pickup' ? 'border-[#4c1d95] bg-[#f5f3ff]' : 'border-[#e8d9bd]'}`}
                      >
                        <MapPin size={18} /> {t('pickup')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderType('delivery')}
                        aria-pressed={orderType === 'delivery'}
                        className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-3 py-3 text-sm font-bold ${orderType === 'delivery' ? 'border-[#4c1d95] bg-[#f5f3ff]' : 'border-[#e8d9bd]'}`}
                      >
                        <Truck size={18} /> {t('delivery')} · {euro(DELIVERY_FEE)}
                      </button>
                    </div>
                    {orderType === 'pickup' && <p className="mt-2 text-xs text-[#8a6d3b]">{t('pickupFree')}</p>}
                  </div>
                  {(
                    [
                      ['name', t('name'), 'text'],
                      ['email', t('email'), 'email'],
                      ['address', t('address'), 'text'],
                      ['city', t('city'), 'text'],
                    ] as const
                  ).map(([field, label, type]) => {
                    if (field === 'address' && orderType === 'pickup') return null
                    if (field === 'city' && orderType === 'pickup') return null
                    return (
                      <div key={field}>
                        <label htmlFor={`f-${field}`} className="mb-1 block text-sm font-bold">{label}</label>
                        <input
                          id={`f-${field}`}
                          type={type}
                          value={form[field]}
                          onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                          className="w-full rounded-2xl border border-[#e0c896] bg-white px-4 py-3 text-sm outline-none focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed33]"
                        />
                        {errors[field] && <p className="mt-1 text-xs font-bold text-[#e11d48]">{errors[field]}</p>}
                      </div>
                    )
                  })}
                  <div className="rounded-2xl bg-[#faf3e7] p-4 text-sm font-bold">
                    <div className="flex justify-between"><span>{t('subtotal')}</span><span>{euro(subtotal)}</span></div>
                    <div className="mt-1 flex justify-between"><span>{t('deliveryFee')}</span><span>{deliveryFee ? euro(deliveryFee) : t('free')}</span></div>
                    <div className="mt-2 flex justify-between border-t border-[#e0c896] pt-2 text-base"><span>{t('total')}</span><span className="text-[#4c1d95]">{euro(grandTotal)}</span></div>
                  </div>
                  <button type="submit" className="w-full rounded-full bg-[#e11d48] px-5 py-3 font-bold text-white hover:bg-[#be123c]">
                    {t('placeOrder')} · {euro(grandTotal)}
                  </button>
                  <p className="text-center text-xs text-[#8a6d3b]">{t('checkoutNote')}</p>
                  <button type="button" onClick={() => setStep('cart')} className="w-full rounded-full border border-[#e0c896] px-5 py-2.5 text-sm font-bold hover:bg-[#f3e5c8]">
                    {t('backToCart')}
                  </button>
                </form>
              ) : cart.length === 0 ? (
                <div className="py-10 text-center">
                  <ShoppingBag size={40} className="mx-auto text-[#d9a441]" />
                  <p className="mt-3 font-bold">{t('cartEmpty')}</p>
                  <button
                    onClick={() => { setDrawerOpen(false); document.getElementById('bakes')?.scrollIntoView({ behavior: 'smooth' }) }}
                    className="mt-4 rounded-full bg-[#2b1d12] px-5 py-2.5 text-sm font-bold text-white"
                  >
                    {t('cartBrowse')}
                  </button>
                </div>
              ) : (
                <ul className="space-y-3">
                  {cart.map((item) => (
                    <li key={item.key} className="flex items-center gap-3 rounded-2xl border border-[#e8d9bd] bg-white p-3">
                      <span
                        className="h-12 w-12 shrink-0 rounded-full border-2 border-white shadow"
                        style={{ background: item.kind === 'pie' && item.flavor ? FLAVORS[item.flavor].filling : (BAKES.find((b) => b.id === item.bakeId)?.filling ?? '#d9a441') }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{itemLabel(item)}</p>
                        <p className="text-xs text-[#8a6d3b]">{euro(item.price)} {t('each')}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <button onClick={() => setItemQty(item.key, item.qty - 1)} aria-label="Decrease quantity" className="grid h-7 w-7 place-items-center rounded-full border border-[#e0c896] hover:bg-[#f3e5c8]">
                            <Minus size={14} weight="bold" />
                          </button>
                          <span className="w-6 text-center text-sm font-extrabold">{item.qty}</span>
                          <button onClick={() => setItemQty(item.key, item.qty + 1)} aria-label="Increase quantity" className="grid h-7 w-7 place-items-center rounded-full border border-[#e0c896] hover:bg-[#f3e5c8]">
                            <Plus size={14} weight="bold" />
                          </button>
                        </div>
                      </div>
                      <div className="text-end">
                        <p className="text-sm font-extrabold">{euro(item.price * item.qty)}</p>
                        <button onClick={() => setItemQty(item.key, 0)} aria-label={t('remove')} className="mt-1 rounded-full p-1 text-[#e11d48] hover:bg-[#ffe4e6]">
                          <Trash size={16} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {step === 'cart' && cart.length > 0 && (
              <div className="border-t border-[#e8d9bd] px-5 py-4">
                <div className="flex justify-between font-bold">
                  <span>{t('subtotal')}</span>
                  <span>{euro(subtotal)}</span>
                </div>
                <button
                  onClick={() => setStep('form')}
                  className="mt-3 w-full rounded-full bg-[#4c1d95] px-5 py-3 font-bold text-white hover:bg-[#6d28d9]"
                >
                  {t('checkout')} · {euro(subtotal)}
                </button>
                <button onClick={() => setDrawerOpen(false)} className="mt-2 w-full rounded-full border border-[#e0c896] px-5 py-2.5 text-sm font-bold hover:bg-[#f3e5c8]">
                  {t('continueShopping')}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}

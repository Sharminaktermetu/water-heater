"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronDown,
  Clock3,
  Flame,
  Gauge,
  Rotate3D,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Thermometer,
  Truck,
} from "lucide-react";
import { PRODUCT } from "../product-data";

const faqs = [
  {
    question: "এই ট্যাপে কি গরম ও ঠান্ডা পানি পাওয়া যায়?",
    answer:
      "হ্যাঁ, পণ্যের নকশা অনুযায়ী গরম ও ঠান্ডা পানি ব্যবহারের সুবিধা রয়েছে।",
  },
  {
    question: "পানির তাপমাত্রা কি দেখা যাবে?",
    answer: "হ্যাঁ, ডিজিটাল ডিসপ্লেতে পানির প্রদর্শিত তাপমাত্রা দেখা যাবে।",
  },
  {
    question: "প্যাকেজে কি হ্যান্ড শাওয়ার থাকবে?",
    answer: "",
  },
  {
    question: "ইনস্টলেশনের আগে কী নিশ্চিত করতে হবে?",
    answer: PRODUCT.installationNote,
  },
];

export default function ProductLandingPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [deliveryArea, setDeliveryArea] = useState("");
  const [cycleSecondsRemaining, setCycleSecondsRemaining] = useState(
    7 * 60 * 60,
  );
  const [status, setStatus] = useState({
    loading: false,
    error: "",
    success: "",
  });

  const [selectedVariantId, setSelectedVariantId] = useState(
    PRODUCT.variants[0].id,
  );
  const selectedVariant = PRODUCT.variants.find(
    (variant) => variant.id === selectedVariantId,
  );
  const selectedPrice = selectedVariant.price;
  const deliveryCharge = deliveryArea
    ? PRODUCT.deliveryCharges[deliveryArea]
    : null;
  const total =
    deliveryCharge === null ? null : selectedPrice * quantity + deliveryCharge;

  useEffect(() => {
    const cycleDurationSeconds = 7 * 60 * 60;
    const cycleStartedAt = Date.now();
    const timerId = window.setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - cycleStartedAt) / 1000);
      setCycleSecondsRemaining(
        cycleDurationSeconds - (elapsedSeconds % cycleDurationSeconds),
      );
    }, 1000);

    return () => window.clearInterval(timerId);
  }, []);

  const cycleCountdown = [
    Math.floor(cycleSecondsRemaining / 3600),
    Math.floor((cycleSecondsRemaining % 3600) / 60),
    cycleSecondsRemaining % 60,
  ]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");

  const scrollToOrder = () => {
    document.getElementById("order")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    const variant =
      PRODUCT.variants.find((v) => v.id === selectedVariantId) ||
      PRODUCT.variants[0];
    const unitPrice = Number(variant?.price ?? PRODUCT.price ?? 0);
    const deliveryCharge = Number(PRODUCT.deliveryCharges[deliveryArea] ?? 0);

    setStatus({ loading: true, error: "", success: "" });
    try {
      const res = await fetch(
        "https://order-dash-backen.vercel.app/api/pages/water/orders",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customer: {
              name: fd.get("name"),
              phone: fd.get("phone"),
              address: fd.get("address"),
            },
            product: {
              name: PRODUCT.productName ?? PRODUCT.name ?? "Product",
              price: unitPrice,
              variantId: variant?.id,
              variantLabel: variant?.label,
            },
            quantity: 1,
            deliveryArea, // insideDhaka / outsideDhaka
            deliveryCharge,
            amount: unitPrice + deliveryCharge, // মোট বিল
            note: `Variant: ${variant?.label} · Delivery: ${deliveryArea}`,
          }),
        },
      );
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.message || "অর্ডার পাঠানো যায়নি।");
      setStatus({
        loading: false,
        error: "",
        success: result.message || "অর্ডার গ্রহণ করা হয়েছে!",
      });
      form.reset();
    } catch (err) {
      setStatus({
        loading: false,
        error: err.message || "অর্ডার পাঠানো যায়নি।",
        success: "",
      });
    }
  }

  return (
    <main className="min-h-screen bg-white pb-20 text-slate-900 lg:pb-0">
      {/* ================= HEADER ================= */}
      <header className="fixed top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-2 lg:flex-nowrap lg:gap-2 lg:px-8">
          <div className="flex items-center gap-2">
            <div>
              <Image
                src="/images/logo.jpeg"
                alt="Daily Hut"
                width={40}
                height={40}
                priority
                className="h-10 w-10 rounded-full object-cover"
              />
            </div>
          </div>

          <div className="order-3 flex w-full justify-center lg:order-none lg:w-auto">
            <div
              aria-label="৭ ঘণ্টার পুনরাবৃত্ত টাইমার"
              className="inline-flex max-w-full items-center gap-1 whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-medium text-slate-700 sm:gap-2 sm:px-3 sm:py-2 sm:text-sm"
            >
              <Clock3 size={14} className="shrink-0 text-cyan-700" />
              <span className="whitespace-nowrap text-xs sm:text-sm lg:text-2xl">
                বাকি মাত্র{" "}
                <time className="font-mono font-bold tabular-nums text-red-600">
                  {cycleCountdown}
                </time>{" "}
                ঘন্টা{" "}
              </span>
            </div>
          </div>

          <button
            onClick={scrollToOrder}
            className="shrink-0 rounded-full bg-[#22d3ee] px-3 py-2 text-xs font-bold text-black transition hover:bg-[#67e8f9] sm:px-5 sm:py-2.5 sm:text-sm"
          >
            অর্ডার করুন
          </button>
        </div>
      </header>

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden pt-28">
        {/* Background glow */}
        <div className="absolute left-[-200px] top-[150px] h-[400px] w-[400px] rounded-full bg-cyan-400/10 blur-[120px]" />
        <div className="absolute right-[-200px] top-[100px] h-[500px] w-[500px] rounded-full bg-cyan-400/10 blur-[140px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-20 pt-8 lg:grid-cols-2 lg:px-8 lg:pb-28">
          {/* LEFT */}
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-700">
              <Sparkles size={15} />
              তাৎক্ষণিক গরম পানির সমাধান
            </div>

            <h1 className="max-w-3xl text-4xl font-black leading-[1.05] sm:text-5xl lg:text-7xl">
              ডিজিটাল
              <span className="block text-cyan-700">ইনস্ট্যান্ট হট</span>
              ওয়াটার ট্যাপ
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              ডিজিটাল তাপমাত্রা ডিসপ্লে ও {selectedVariant.label} এই ট্যাপটি
              রান্নাঘর ও বাথরুমে তাৎক্ষণিক গরম পানি ব্যবহারের সুবিধা দেয়।
            </p>

            {/* Feature pills */}
            <div className="mt-7 flex flex-wrap gap-3">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm">
                <Thermometer size={16} className="text-cyan-700" />
                গরম ও ঠান্ডা পানি
              </div>

              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm">
                <Rotate3D size={16} className="text-cyan-700" />
                ৩৬০° ঘূর্ণন
              </div>

              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm">
                <Gauge size={16} className="text-cyan-700" />
                ডিজিটাল ডিসপ্লে
              </div>
            </div>

            {/* Price */}
            <div className="mt-8 flex items-end gap-4">
              <div>
                <p className="text-sm text-slate-500">বর্তমান মূল্য</p>

                <div className="flex items-center gap-3">
                  <span className="text-4xl font-black text-cyan-700">
                    ৳{selectedPrice.toLocaleString("bn-BD")}
                  </span>

                  <span className="text-lg text-slate-500 line-through">
                    ৳{PRODUCT.regularPrice.toLocaleString("bn-BD")}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={scrollToOrder}
                className="group flex items-center justify-center gap-3 rounded-xl bg-[#22d3ee] px-7 py-4 font-black text-black transition hover:scale-[1.02] hover:bg-[#67e8f9]"
              >
                <ShoppingCart size={20} />
                অর্ডার করুন
              </button>

              <a
                href="tel:+8801715000000"
                className="flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-7 py-4 font-bold transition hover:bg-slate-100"
              >
                কল করুন
              </a>
            </div>

            {/* Trust */}
            <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <Truck size={17} className="text-cyan-700" />
                সারাদেশে ডেলিভারি
              </div>

              <div className="flex items-center gap-2">
                <ShieldCheck size={17} className="text-cyan-700" />
                মানসম্মত পণ্য
              </div>
            </div>
          </div>

          {/* RIGHT PRODUCT */}
          <div className="relative">
            <div className="absolute inset-10 rounded-full bg-cyan-400/20 blur-[100px]" />

            <div className="relative overflow-hidden rounded-[35px] border border-slate-200 bg-white shadow-2xl shadow-cyan-400/10">
              <Image
                src="/images/watertap.jpeg"
                alt="ডিজিটাল ইনস্ট্যান্ট ইলেকট্রিক হট ওয়াটার ট্যাপ"
                width={1200}
                height={1200}
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="h-auto w-full object-cover"
              />
            </div>

            {/* Floating badge */}
            <div className="absolute -bottom-5 -left-3 rounded-2xl border border-cyan-400/30 bg-white/95 px-5 py-4 shadow-xl backdrop-blur-xl sm:left-[-25px]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-400/10">
                  <Flame className="text-cyan-700" />
                </div>

                <div>
                  <p className="text-xs text-slate-500">তাৎক্ষণিক গরম পানি</p>
                  <p className="font-bold">স্মার্ট ওয়াটার সল্যুশন</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PRODUCT SHOWCASE ================= */}
      <section className="relative overflow-hidden bg-slate-50">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/10 blur-[140px]" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[4px] text-cyan-700">
              পণ্যের ধরন বেছে নিন
            </span>
            <h2 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">
              আপনার প্রয়োজনমতো হট ওয়াটার ট্যাপ বেছে নিন
            </h2>
            <p className="mt-4 text-slate-600">
              হ্যান্ড শাওয়ারসহ ও হ্যান্ড শাওয়ার ছাড়া—দুটি সংস্করণ দেখুন।
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {PRODUCT.variants.map((variant) => (
              <article
                key={variant.id}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="w-full bg-slate-100">
                  <Image
                    src={variant.image}
                    alt={variant.imageAlt}
                    width={1200}
                    height={1800}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="block h-auto w-full"
                  />
                </div>

                <div className="p-6 sm:p-8">
                  <h3 className="text-2xl font-black">{variant.label}</h3>
                  <p className="mt-3 min-h-14 leading-7 text-slate-600">
                    {variant.description}
                  </p>

                  <details className="mt-5 rounded-xl border border-slate-200 p-4 bg-amber-100">
                    <summary className="cursor-pointer font-semibold text-red-700 bg">
                      বিস্তারিত জানতে ক্লিক করুন
                    </summary>
                    <div className="mt-4 space-y-5 text-sm leading-7 text-slate-600">
                      <div className="space-y-3">
                        <p>{variant.intro}</p>
                        <p>{variant.details}</p>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          পণ্যের বিশেষ বৈশিষ্ট্য
                        </h4>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {variant.features.map((feature) => (
                            <li key={feature}>{feature}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          কেন ব্যবহার করবেন
                        </h4>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {variant.whyChoose.map((reason) => (
                            <li key={reason}>{reason}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          কোথায় ব্যবহার করতে পারবেন
                        </h4>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {PRODUCT.usageAreas.map((area) => (
                            <li key={area}>{area}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          পণ্যের স্পেসিফিকেশন
                        </h4>
                        <dl className="mt-2 space-y-1">
                          {PRODUCT.specifications.map(([name, value]) => (
                            <div
                              key={name}
                              className="grid gap-1 sm:grid-cols-[170px_1fr]"
                            >
                              <dt className="font-semibold text-slate-800">
                                {name}
                              </dt>
                              <dd>{value}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          প্যাকেজে যা থাকছে
                        </h4>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {variant.packageItems.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                        <p className="mt-2">
                          অতিরিক্ত ফিটিংস বা আনুষঙ্গিক সামগ্রী প্যাকেজভেদে আলাদা
                          হতে পারে; অর্ডারের আগে নিশ্চিত হয়ে নিন।
                        </p>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          ইনস্টলেশন ও নিরাপত্তা
                        </h4>
                        <p className="mt-2">{PRODUCT.installationNote}</p>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {PRODUCT.safetyInstructions.map((instruction) => (
                            <li key={instruction}>{instruction}</li>
                          ))}
                        </ul>
                        <p className="mt-2">{PRODUCT.performanceNote}</p>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          মূল্য, ডেলিভারি ও পেমেন্ট
                        </h4>
                        <p className="mt-2">
                          বর্তমান মূল্য ৳{variant.price.toLocaleString("bn-BD")}
                          । ঢাকার ভিতরে ডেলিভারি ৳
                          {PRODUCT.deliveryCharges.insideDhaka.toLocaleString(
                            "bn-BD",
                          )}
                          , ঢাকার বাইরে ৳
                          {PRODUCT.deliveryCharges.outsideDhaka.toLocaleString(
                            "bn-BD",
                          )}
                          । সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা রয়েছে।
                        </p>
                        <p className="mt-2">
                          পণ্য হাতে পেয়ে অর্ডারের সঙ্গে পণ্য মিলিয়ে নিন।
                        </p>
                      </div>
                    </div>
                  </details>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-2xl font-black text-cyan-700">
                      ৳{variant.price.toLocaleString("bn-BD")}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(variant.id);
                        scrollToOrder();
                      }}
                      className="rounded-xl bg-[#22d3ee] px-5 py-3 font-bold text-black transition hover:bg-[#67e8f9]"
                    >
                      অর্ডার করুন
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-bold uppercase tracking-[4px] text-cyan-700">
            সহজ অর্ডার প্রক্রিয়া
          </span>

          <h2 className="mt-3 text-3xl font-black sm:text-5xl">
            অর্ডার করবেন যেভাবে
          </h2>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              number: "01",
              title: "অর্ডার করুন",
              text: "নিচের ফর্মে পণ্যের ধরন, ডেলিভারি এলাকা ও যোগাযোগের তথ্য দিন।",
            },
            {
              number: "02",
              title: "অর্ডার নিশ্চিতকরণ",
              text: "অর্ডার নিশ্চিত করতে আমাদের প্রতিনিধি আপনার সঙ্গে যোগাযোগ করবেন।",
            },
            {
              number: "03",
              title: "পণ্য গ্রহণ করুন",
              text: "আপনার ঠিকানায় product পৌঁছে যাবে।",
            },
          ].map((item) => (
            <div
              key={item.number}
              className="relative rounded-3xl border border-slate-200 bg-slate-50 p-8"
            >
              <div className="text-6xl font-black text-cyan-700/10">
                {item.number}
              </div>

              <h3 className="mt-3 text-xl font-bold">{item.title}</h3>

              <p className="mt-3 leading-7 text-slate-500">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section className="mx-auto max-w-4xl px-4 py-20">
        <div className="text-center">
          <span className="text-sm font-bold uppercase tracking-[4px] text-cyan-700">
            সাধারণ প্রশ্নাবলি
          </span>

          <h2 className="mt-3 text-3xl font-black sm:text-5xl">
            সাধারণ প্রশ্ন
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;

            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                  className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left"
                >
                  <span className="font-bold">{faq.question}</span>

                  <ChevronDown
                    size={20}
                    className={`shrink-0 text-cyan-700 transition ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  id={`faq-answer-${index}`}
                  hidden={!isOpen}
                  className="border-t border-slate-200 px-5 pb-5 pt-4 text-sm leading-7 text-slate-600"
                >
                  {faq.question === "প্যাকেজে কি হ্যান্ড শাওয়ার থাকবে?"
                    ? selectedVariant.id === "with-hand-shower"
                      ? "হ্যাঁ, এই সংস্করণের প্যাকেজে হ্যান্ড শাওয়ার রয়েছে।"
                      : "না, এই সংস্করণের প্যাকেজে হ্যান্ড শাওয়ার নেই।"
                    : faq.answer}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= ORDER ================= */}
      <section
        id="order"
        className="relative overflow-hidden bg-slate-50 px-4 py-20"
      >
        <div className="absolute right-[-200px] top-[-200px] h-[500px] w-[500px] rounded-full bg-cyan-400/10 blur-[130px]" />

        <div className="relative mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[4px] text-cyan-700">
              অর্ডার করুন
            </span>

            <h2 className="mt-3 text-3xl font-black sm:text-5xl">
              আপনার অর্ডারটি দিন
            </h2>

            <p className="mt-4 text-slate-600">
              নিচের তথ্যগুলো পূরণ করুন। আমাদের প্রতিনিধি আপনার সাথে যোগাযোগ
              করবে।
            </p>
          </div>

          <div className="mt-10 grid gap-8 rounded-[30px] border border-slate-200 bg-slate-50 p-5 sm:p-8 lg:grid-cols-[1fr_360px]">
            {/* FORM */}
             {status.error && (
                      <p
                        role="alert"
                        className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-600"
                      >
                        {status.error}
                      </p>
                    )}
                    {status.success && (
                      <p
                        role="status"
                        className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold leading-6 text-emerald-700"
                      >
                        {status.success}
                      </p>
                    )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold">
                  পণ্যের ধরন নির্বাচন করুন
                </legend>

                <div className="grid gap-3 sm:grid-cols-2">
                  {PRODUCT.variants.map((variant) => (
                    <label
                      key={variant.id}
                      className={`cursor-pointer rounded-xl border p-4 transition focus-within:ring-2 focus-within:ring-cyan-300 ${
                        selectedVariantId === variant.id
                          ? "border-cyan-400 bg-cyan-400/10"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="product-variant"
                        value={variant.id}
                        checked={selectedVariantId === variant.id}
                        onChange={() => setSelectedVariantId(variant.id)}
                        className="sr-only"
                      />
                      <span className="block font-bold">{variant.label}</span>
                      <span className="mt-1 block text-sm text-slate-600">
                        {variant.description}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="customer-name"
                  className="mb-2 block text-sm font-semibold"
                >
                  আপনার নাম
                </label>

                <input
                  id="customer-name"
                  name="name"
                  type="text"
                  required
                  placeholder="আপনার নাম লিখুন"
                  autoComplete="name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none transition placeholder:text-slate-400 focus:border-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="customer-phone"
                  className="mb-2 block text-sm font-semibold"
                >
                  মোবাইল নম্বর
                </label>

                <input
                  id="customer-phone"
                  name="phone"
                  type="tel"
                  required
                  placeholder="01XXXXXXXXX"
                  autoComplete="tel"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none transition placeholder:text-slate-400 focus:border-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="shipping-address"
                  className="mb-2 block text-sm font-semibold"
                >
                  সম্পূর্ণ ঠিকানা
                </label>

                <textarea
                  id="shipping-address"
                  name="address"
                  required
                  rows={4}
                  placeholder="আপনার সম্পূর্ণ ঠিকানা লিখুন"
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none transition placeholder:text-slate-400 focus:border-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="delivery-area"
                  className="mb-2 block text-sm font-semibold"
                >
                  ডেলিভারি এলাকা
                </label>
                <select
                  id="delivery-area"
                  name="deliveryArea"
                  value={deliveryArea}
                  onChange={(event) => setDeliveryArea(event.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none transition focus:border-cyan-400"
                >
                  <option value="">ডেলিভারি এলাকা নির্বাচন করুন</option>
                  <option value="insideDhaka">
                    ঢাকার ভিতরে — ৳
                    {PRODUCT.deliveryCharges.insideDhaka.toLocaleString(
                      "bn-BD",
                    )}
                  </option>
                  <option value="outsideDhaka">
                    ঢাকার বাইরে — ৳
                    {PRODUCT.deliveryCharges.outsideDhaka.toLocaleString(
                      "bn-BD",
                    )}
                  </option>
                </select>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#22d3ee] py-4 font-black text-black transition hover:bg-[#67e8f9]"
              >
                <ShoppingCart size={20} />
                অর্ডার কনফার্ম করুন
              </button>
            </form>

            {/* ORDER SUMMARY */}
            <div className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex gap-4">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  <Image
                    src={selectedVariant.image}
                    alt={selectedVariant.imageAlt}
                    fill
                    sizes="96px"
                    className="object-contain"
                  />
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold">{PRODUCT.name}</h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {selectedVariant.label}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-600">
                {selectedVariant.details}
              </p>

              <div className="mt-6 border-t border-slate-200 pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">পরিমাণ</span>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      aria-label="পরিমাণ কমান"
                      className="h-8 w-8 rounded-lg border border-slate-200 bg-slate-50"
                    >
                      -
                    </button>

                    <span className="w-5 text-center font-bold">
                      {quantity}
                    </span>
                   
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      aria-label="পরিমাণ বাড়ান"
                      className="h-8 w-8 rounded-lg border border-slate-200 bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">পণ্যের মূল্য</span>

                    <span>
                      ৳{(selectedPrice * quantity).toLocaleString("bn-BD")}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-600">ডেলিভারি চার্জ</span>

                    <span>
                      {deliveryCharge === null
                        ? "এলাকা নির্বাচন করুন"
                        : `৳${deliveryCharge.toLocaleString("bn-BD")}`}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-5">
                  <span className="font-bold">সর্বমোট</span>

                  <span className="text-2xl font-black text-cyan-700">
                    {total === null ? "—" : `৳${total.toLocaleString("bn-BD")}`}
                  </span>
                </div>
                <p className="mt-4 text-xs leading-5 text-slate-500">
                  ক্যাশ অন ডেলিভারি সুবিধা রয়েছে। পণ্য হাতে পেয়ে অর্ডারের সঙ্গে
                  মিলিয়ে নিন।
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-slate-200 bg-white px-4 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="text-xl font-black">
              <span className="text-cyan-700">Dailyhutbd</span>
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              দৈনন্দিন জীবনের প্রয়োজনীয় পণ্য, Dailyhutbd-এর সঙ্গে।
            </p>
          </div>

          <p className="text-xs text-slate-500">
            {/* © {new Date().getFullYear()} DailyHut. All rights reserved. */}
          </p>
        </div>
      </footer>

      {/* ================= MOBILE STICKY CTA ================= */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <p className="text-[10px] text-slate-500">বর্তমান মূল্য</p>

            <p className="text-xl font-black text-cyan-700">
              ৳{selectedPrice.toLocaleString("bn-BD")}
            </p>
          </div>

          <button
            onClick={scrollToOrder}
            className="flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-black text-black"
          >
            <ShoppingCart size={18} />
            অর্ডার করুন
          </button>
        </div>
      </div>
    </main>
  );
}

import ProductLandingPage from "./components/product-landing-page";

export const metadata = {
  title: "ডিজিটাল ইনস্ট্যান্ট ইলেকট্রিক হট ওয়াটার ট্যাপ | Dailyhutbd",
  description:
    "হ্যান্ড শাওয়ারসহ বা ছাড়া ডিজিটাল ইনস্ট্যান্ট ইলেকট্রিক হট ওয়াটার ট্যাপ অর্ডার করুন Dailyhutbd থেকে। সারা বাংলাদেশে ডেলিভারি ও ক্যাশ অন ডেলিভারি সুবিধা।",
  keywords: [
    "ইনস্ট্যান্ট হট ওয়াটার ট্যাপ",
    "ইলেকট্রিক হট ওয়াটার ট্যাপ বাংলাদেশ",
    "হ্যান্ড শাওয়ারসহ হট ওয়াটার ট্যাপ",
    "হ্যান্ড শাওয়ার ছাড়া হট ওয়াটার ট্যাপ",
    "Dailyhutbd",
  ],
  openGraph: {
    type: "website",
    locale: "bn_BD",
    siteName: "Dailyhutbd",
    title: "ডিজিটাল ইনস্ট্যান্ট ইলেকট্রিক হট ওয়াটার ট্যাপ | Dailyhutbd",
    description:
      "হ্যান্ড শাওয়ারসহ ও হ্যান্ড শাওয়ার ছাড়া—দুটি সংস্করণই পাওয়া যাচ্ছে।",
  },
  twitter: {
    card: "summary_large_image",
    title: "ডিজিটাল ইনস্ট্যান্ট ইলেকট্রিক হট ওয়াটার ট্যাপ | Dailyhutbd",
    description:
      "হ্যান্ড শাওয়ারসহ ও হ্যান্ড শাওয়ার ছাড়া—দুটি সংস্করণই পাওয়া যাচ্ছে।",
  },
};

export const viewport = {
  themeColor: "#ffffff",
};

export default function Page() {
  return <ProductLandingPage />;
}

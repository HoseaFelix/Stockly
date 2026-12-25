import Image from "next/image";
import Link from "next/link";
import MarketplaceHeader from "../../components/MarketplaceHeader";

export const metadata = {
  title: "About Stockly | Stockly",
  description: "Meet the two co-founders building a simpler way to shop for groceries around Osogbo.",
};

const founders = [
  {
    name: "Bamidele Olayinka Oluwasegun",
    role: "Co-founder · Creative & Operations",
    image: "https://res.cloudinary.com/qvcdjpry/image/upload/v1798222344/stockly-migration/public/founders/yinka-bamidele-ed68bb664d4f18ee.jpg",
    intro: "Yinka brings the human side of Stockly to life, connecting product decisions to good design and the needs of the people we serve.",
    background: "A Computer Science graduate with experience in graphic design, computer operations, customer support, and practical problem-solving across everyday business workflows.",
    strengths: ["Visual design", "Customer experience", "Operations", "Team collaboration"],
  },
  {
    name: "Hosea Felix O.",
    role: "Co-founder · Web Developer",
    image: "https://res.cloudinary.com/qvcdjpry/image/upload/v1798222346/stockly-migration/public/founders/hosea-okoroafor-2982cdb2a781711f.jpg",
    intro: "Hosea builds the product experience behind Stockly, turning everyday shopping needs into clear, useful digital tools.",
    background: "A frontend developer and AI-focused technology professional with experience across modern web development, e-commerce, AI data training, model evaluation, and technical writing.",
    strengths: ["React and Next.js", "Product engineering", "AI data quality", "Accessible interfaces"],
  },
];

export default function AboutPage() {
  return <><MarketplaceHeader/><main className="about-page">
    <section className="about-hero"><div className="about-hero-copy"><span className="eyebrow market-eyebrow"><i/> THE PEOPLE BEHIND STOCKLY</span><h1>Good groceries.<br/><em>Good people.</em></h1><p>Stockly is being built by two friends who believe getting everyday groceries should feel simple, local, and dependable.</p><Link href="/#market-goods" className="primary-button">Explore the marketplace</Link></div><div className="about-hero-card"><span>BUILT IN OSOGBO</span><strong>From local shelves<br/>to your doorstep.</strong><small>Making the everyday shop feel a little easier.</small></div></section>
    <section className="about-story"><div><span className="eyebrow market-eyebrow"><i/> WHY WE STARTED</span><h2>Shopping should feel closer to home.</h2></div><div><p>Stockly brings local markets and familiar stores into one simple place. We are creating a better bridge between the people who sell everyday goods and the people who need them.</p><p>Our work combines thoughtful technology, clear information, and a genuine understanding of how people shop in Osogbo. The goal is not to make shopping complicated; it is to make the next basket easier.</p></div></section>
    <section className="founders-section"><div className="about-section-heading"><span className="eyebrow market-eyebrow"><i/> MEET THE FOUNDERS</span><h2>Two perspectives.<br/><em>One shared mission.</em></h2></div><div className="founder-grid">{founders.map((founder) => <article className="founder-card" key={founder.name}><div className="founder-image"><Image src={founder.image} alt={founder.name} fill sizes="(max-width: 650px) 100vw, 50vw"/></div><div className="founder-content"><span className="founder-role">{founder.role}</span><h3>{founder.name}</h3><p className="founder-intro">{founder.intro}</p><p>{founder.background}</p><div className="founder-strengths">{founder.strengths.map((strength) => <span key={strength}>{strength}</span>)}</div></div></article>)}</div></section>
    <section className="about-values"><div><span className="eyebrow market-eyebrow"><i/> WHAT GUIDES US</span><h2>Useful by design.<br/><em>Local by heart.</em></h2></div><div className="value-list"><div><b>01</b><span><strong>Keep it clear</strong><small>Good product information should help people decide quickly and confidently.</small></span></div><div><b>02</b><span><strong>Support local</strong><small>Every order is a chance to make nearby sellers easier to find and serve.</small></span></div><div><b>03</b><span><strong>Build with care</strong><small>We sweat the details that make a digital experience feel trustworthy.</small></span></div></div></section>
    <section className="about-cta"><div><span>READY WHEN YOU ARE</span><h2>Find your next<br/>good thing.</h2></div><Link href="/" className="market-cta-button">Shop Stockly <span>↗</span></Link></section>
    <footer className="market-footer about-footer"><Link href="/" className="market-brand"><Image className="footer-brand-image" src="https://res.cloudinary.com/qvcdjpry/image/upload/v1798222644/stockly-migration/public/stockly-icon-ca044a1c1f0a8fbe.png" alt="" width={28} height={28}/><span>stockly</span></Link><p>Good groceries, brought closer.</p><div><Link href="/stores">Stores</Link><Link href="/about">About us</Link><Link href="/account">Your account</Link><Link href="/privacy">Privacy</Link></div><small>© 2026 Stockly · Osogbo, Osun State</small></footer>
  </main></>;
}

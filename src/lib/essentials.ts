// The 10 Essential Questions content, shared by /essentials and the
// Roof Replacement Guide ebook.
//
// `answer` is the general advice for any homeowner. `ours` is French Roofing's own answer (Brittany, 2026-12-03),
// taken from Sean's approved answers in the Notion Customer FAQs and the brand guide's proof points; keep it in step
// with those. `{reviews}` in an answer is filled in from src/data/google-reviews.json.

export type EssentialLink = { label: string; href: string };

export const ESSENTIAL_QUESTIONS: { number: number; question: string; answer: string; ours: string; oursLinks: EssentialLink[] }[] = [
  {
    number: 1,
    question: "Are you licensed and insured?",
    answer:
      "This is the first thing you should ask - no exceptions. A valid license means the contractor has met the requirements set by the state and is authorized to perform roofing work in your area. Insurance protects you from liability if something goes wrong during the project. In Oregon, you can verify any contractor's license at the Construction Contractors Board (CCB) website. If someone can't give you a CCB number on the spot, that's a major red flag.",
    ours:
      "Yes. French Roofing is licensed, insured, and bonded in Oregon under CCB #203933, and you're welcome to look us up on the CCB site anytime. Property managers and HOAs can get a W-9 from our office and a certificate of insurance from our insurance agent.",
    oursLinks: [],
  },
  {
    number: 2,
    question: "Do you have experience with this type of roofing project?",
    answer:
      "Not all roofing contractors specialize in the same types of projects. Whether you need a roof repair or a full roof replacement, it's important to choose a contractor with experience relevant to your specific needs. Ask about their experience with similar projects and request references or examples of past work.",
    ours:
      "Yes. Sean French started French Roofing in 2014, and we take on everything from small repairs and maintenance to full tear-offs, plus HOA and multi-unit projects and small flat or low-slope sections. Want to see jobs like yours? Browse our past projects, or ask us for references.",
    oursLinks: [{ label: "See our past projects", href: "/past-projects" }],
  },
  {
    number: 3,
    question: "What materials will you use, and why?",
    answer:
      "The quality of roofing materials can significantly impact how long your roof lasts and how well it holds up. Ask the contractor what materials they plan to use and why they recommend those specific products. A good contractor should be able to explain the benefits and help you make an informed decision based on your budget.",
    ours:
      "Our standard roof is CertainTeed shingles over SafeGuard synthetic underlayment and ice and water shield. Every pipe flashing and all the valley metal is new, the flashing is galvanized steel built into the roof system, and ventilation is planned for your roof and spelled out in your estimate. Prefer a different product, or thinking about metal? We'll quote it and walk you through the pros and cons.",
    oursLinks: [{ label: "See the materials we use", href: "/materials" }],
  },
  {
    number: 4,
    question: "What is the project timeline, and how will you communicate updates?",
    answer:
      "Understanding the timeline is essential for planning. Ask about expected start and completion dates, as well as anything that could cause delays. Just as important: how will they keep you in the loop? Phone? Text? Email? You shouldn't have to chase your contractor for updates.",
    ours:
      "When you approve your estimate, we give you a start date, and we schedule around your dates or deadline whenever we can. The crew starts at 8am, and we send your arrival window the day before. Most roofs are torn off and dried in the same day, and in winter we tear off and dry in section by section. During the install, you get daily reports with photos in your client portal. If weather moves your date, we reschedule and let you know.",
    oursLinks: [],
  },
  {
    number: 5,
    question: "What warranties or guarantees do you offer?",
    answer:
      "A reputable contractor should stand behind their work with warranties - both for materials and for labor. The manufacturer warranty covers defective materials, but the workmanship warranty covers installation errors. That's the one the roofer controls. Ask for written documentation outlining exactly what's covered and for how long. Be cautious of contractors who are vague about warranty terms.",
    ours:
      "Every new roof comes with our workmanship warranty: 5 years on 30-year roofs and 10 years on 50-year roofs (repairs and maintenance don't carry one). You also get CertainTeed's manufacturer warranty on the shingles, and a premium 50-year system extends that coverage. Your written warranty is issued once the final payment is processed, and it can be transferred one time if you sell your home. If your new roof ever leaks, call us and we'll send someone out right away.",
    oursLinks: [{ label: "Read our warranty details", href: "/warranties" }],
  },
  {
    number: 6,
    question: "Do you have any certifications or accreditations?",
    answer:
      "Certifications from industry organizations and manufacturers demonstrate a commitment to professionalism and quality. Ask if the contractor holds any certifications or memberships in roofing associations. Certifications from manufacturers like CertainTeed indicate specialized training in installing specific roofing products - which directly affects the quality of your install and the warranty coverage you receive.",
    ours:
      "Yes. French Roofing is CertainTeed Certified, and every member of our crew is trained and certified in the products we install.",
    oursLinks: [],
  },
  {
    number: 7,
    question: "How will you protect my property during the project?",
    answer:
      "Roofing projects can get messy - debris, nails, old shingles everywhere. Ask the contractor how they plan to protect your landscaping, siding, windows, and other areas of your property. Will they use tarps or plywood to safeguard your yard? Will they do a thorough cleanup and magnet sweep afterward?",
    ours:
      "We leave your property cleaner than we found it. Cleanup includes a blower pass for small debris, and on a tear-off we clean out your gutters at no charge. If we miss anything, Sean sends someone back, and he'll come take a look at any landscaping that got disturbed. You don't even need to be home while we work: exterior access is all we need.",
    oursLinks: [],
  },
  {
    number: 8,
    question: "Who will be supervising the project, and how can I reach them?",
    answer:
      "You should know exactly who's overseeing the work on your roof and who to contact if you have questions. Ask who the primary point of contact will be and how to reach them. Having a designated supervisor ensures clear communication and accountability throughout the project - not a game of phone tag with a random office number.",
    ours:
      "You can talk to Sean, the owner, directly about your quote, and he sees every message that comes in. You can also ask for a specific crew lead and we'll do our best to make it happen. While the job is underway, daily photo reports in your client portal show you exactly where things stand.",
    oursLinks: [],
  },
  {
    number: 9,
    question: "Can you provide references or customer reviews?",
    answer:
      "References and reviews give you real insight into a contractor's reputation and the quality of their work. Ask for references from past customers and actually contact them. Check Google reviews, Facebook, and the BBB. A contractor who's confident in their work will be happy to share their track record.",
    ours:
      "Yes, and plenty of them: realtors, general contractors, past clients, similar projects, whatever helps you decide. You can also read our {reviews} and browse our past projects.",
    oursLinks: [{ label: "Read our Google reviews", href: "/reviews" }, { label: "See our past projects", href: "/past-projects" }],
  },
  {
    number: 10,
    question: "What is your payment schedule, and do you require a deposit?",
    answer:
      "Understanding payment terms upfront avoids misunderstandings later. Ask about the payment schedule and whether a deposit is required before work begins. Be cautious of contractors who demand a large upfront payment or request cash-only transactions - that's a red flag. A fair, transparent payment structure is a sign of a professional operation.",
    ours:
      "We take a 50% deposit to book your roof, and the final invoice is due when the job is finished. Check is preferred (mail it to the office or use the ACH option on your invoice), and we accept cards with a 3% processing fee. Need to split it up? The office can split invoices or take partial payments, and we offer financing through a lending partner. Selling your home? We can usually be paid out of escrow.",
    oursLinks: [{ label: "See financing options", href: "/financing" }],
  },
];

export const BONUS_TIP: { question: string; answer: string; ours: string; oursLinks: EssentialLink[] } = {
  question: "Will you provide a detailed written estimate?",
  answer:
    "It almost goes without saying, but just to be sure - always get a detailed written estimate before agreeing to any work. It should include a breakdown of costs for labor, materials, any additional fees, and standard terms for the project. Review it carefully, and don't hesitate to ask for clarification on anything you don't understand. A detailed, transparent estimate is the foundation of a trustworthy working relationship.",
  ours:
    "Yes, every time. We inspect and photograph your roof, then send you a full report and a written estimate, usually within 24 hours and sometimes up to 48. A re-roof estimate covers the full tear-off, hauling away the old materials, inspecting the decking (the first two sheets of plywood are included), and new underlayment, pipe flashings, vents, metal, and shingles. Add-ons are listed as separate line items, and estimates are good for 90 days. Have a bid from another roofer? We'll review it and explain what's different.",
  oursLinks: [{ label: "Get a free roof assessment", href: "/estimate" }],
};

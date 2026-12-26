"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const FAQS = [
  {
    question: "Where can I find the products I purchased?",
    answer:
      "Sign in and open your buyer dashboard, then go to Purchases to review your orders and download any files that are available to you.",
  },
  {
    question: "How do I become a seller on PixelMart?",
    answer:
      "Create an account, submit a seller application with your store name, description, and contact information, and wait for our team to review it. Once approved, you can publish products from your seller dashboard.",
  },
  {
    question: "What should I do if my payment fails?",
    answer:
      "Check the order status in your buyer dashboard and try again if the order is still pending. If the payment was deducted but the order did not complete, email support with your order ID and transaction reference so we can investigate.",
  },
  {
    question: "How do AI recommendations work?",
    answer:
      "On the AI Recommendations page, your request is matched against approved PixelMart products and an AI model selects up to four suggestions with a short explanation. Results are a starting point and may not fit every project, so review each product before buying.",
  },
  {
    question: "How do I report a product or review?",
    answer:
      "Send us a message using the contact form with the product name, link, or review details and a short description of the issue. Our team will review it and take action if it violates our terms.",
  },
];

export function ContactFaq() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl">Frequently asked questions</h2>
        </CardTitle>
        <CardDescription>
          Quick answers to some of the things buyers and sellers ask us most.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion>
          {FAQS.map((faq) => (
            <AccordionItem key={faq.question} value={faq.question}>
              <AccordionTrigger className="text-left text-sm font-medium sm:text-base">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}

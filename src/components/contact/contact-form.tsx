"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { isValidEmail } from "@/lib/auth-validation";

const TOPICS = [
  { value: "general", label: "General question" },
  { value: "order", label: "Order or payment" },
  { value: "seller", label: "Seller support" },
  { value: "report", label: "Report a product or review" },
] as const;

type Topic = (typeof TOPICS)[number]["value"];

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<Topic>("general");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [mailtoHref, setMailtoHref] = useState<string | null>(null);

  function clearFieldError(field: keyof FormErrors) {
    setMailtoHref(null);
    setErrors((current) => {
      if (!current[field]) return current;
      return { ...current, [field]: undefined };
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    const nextErrors: FormErrors = {};

    if (trimmedName.length < 2) {
      nextErrors.name = "Please enter your name.";
    }
    if (!isValidEmail(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (trimmedMessage.length < 10) {
      nextErrors.message = "Please enter a message of at least 10 characters.";
    } else if (trimmedMessage.length > 2000) {
      nextErrors.message = "Please keep your message to 2000 characters or fewer.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setMailtoHref(null);
      return;
    }

    const topicLabel =
      TOPICS.find((item) => item.value === topic)?.label ??
      "General question";
    const subject = `[${topicLabel}] Message from ${trimmedName}`;
    const body = [
      `Name: ${trimmedName}`,
      `Email: ${trimmedEmail}`,
      `Topic: ${topicLabel}`,
      "",
      trimmedMessage,
    ].join("\n");

    const href = `mailto:support@pixelmart.com?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    setMailtoHref(href);
    window.location.href = href;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl">Send us a message</h2>
        </CardTitle>
        <CardDescription>
          Share a few details and we will route your note to the right team.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="contact-name">Name</Label>
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  clearFieldError("name");
                }}
                maxLength={120}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={
                  errors.name ? "contact-name-error" : undefined
                }
              />
              {errors.name ? (
                <p
                  id="contact-name-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="contact-email">Email</Label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearFieldError("email");
                }}
                maxLength={254}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "contact-email-error" : undefined
                }
              />
              {errors.email ? (
                <p
                  id="contact-email-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {errors.email}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-topic">Topic</Label>
            <Select
              value={topic}
              onValueChange={(value) => {
                setTopic(
                  typeof value === "string" ? (value as Topic) : "general",
                );
                setMailtoHref(null);
              }}
            >
              <SelectTrigger id="contact-topic" className="w-full">
                <SelectValue placeholder="Choose a topic" />
              </SelectTrigger>
              <SelectContent>
                {TOPICS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="contact-message">Message</Label>
              <span className="text-xs text-muted-foreground">
                {message.length}/2000
              </span>
            </div>
            <Textarea
              id="contact-message"
              name="message"
              rows={5}
              placeholder="Tell us what you need help with..."
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                clearFieldError("message");
              }}
              maxLength={2000}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message ? "contact-message-error" : undefined
              }
              className="min-h-32 resize-y"
            />
            {errors.message ? (
              <p
                id="contact-message-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {errors.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 border-t pt-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                This opens your email app with your message ready to send to
                support@pixelmart.com.
              </p>
              <Button type="submit" className="w-full sm:w-auto">
                <Send aria-hidden="true" />
                Open email draft
              </Button>
            </div>

            {mailtoHref ? (
              <Alert>
                <AlertTitle>Your email app should now be open</AlertTitle>
                <AlertDescription className="flex flex-col gap-2">
                  <span>
                    Review the draft and send it when you are ready. If nothing
                    opened, use the link below.
                  </span>
                  <a
                    href={mailtoHref}
                    className="self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Open the email draft
                  </a>
                </AlertDescription>
              </Alert>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

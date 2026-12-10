import Link from "next/link";
import LegalPage, { Section, List, ContactSection } from "@/components/LegalPage";

export const metadata = {
  title: "Terms of Use | BouquetofLove",
  description: "The rules for using Bouquet of Love, including what you may upload and send.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      updated="December 7, 2026"
      intro="By using Bouquet of Love you agree to these terms. They are written in plain language. If you do not agree, please do not use the site."
    >
      <Section title="Using Bouquet of Love">
        <p>
          Bouquet of Love is free to use and needs no account. It is provided as it is. We try to keep it working, but we
          cannot promise it will always be available or that a link will work forever.
        </p>
      </Section>

      <Section title="Your content">
        <List
          items={[
            "You keep ownership of the letter, photos and voice message you add.",
            "You allow us to store them, copy them as needed to run the site, and show them to anyone who has your link. We also use them to send the link by email when you ask us to.",
            "Only upload what you own or have permission to share.",
            "Photos and voices of other people need their okay. For photos or voices of a child, you need a parent’s or guardian’s okay.",
          ]}
        />
      </Section>

      <Section title="What is not allowed">
        <List
          items={[
            "Anything illegal.",
            "Nudity or sexual content, and any content that sexualizes children. This is never allowed.",
            "Harassment, threats, bullying, hate, or messages meant to scare or hurt someone.",
            "Other people’s private information shared without their permission.",
            "Pretending to be someone else.",
            "Spam, or sending bouquets or emails to people who do not want them.",
            "Trying to break, overload or scrape the site, or to upload harmful files.",
          ]}
        />
      </Section>

      <Section title="Sending emails">
        <p>
          Only send a bouquet to an email address you are allowed to use, and only to someone who would welcome it. We
          limit how many emails can be sent, and we may block sending that looks like abuse.
        </p>
      </Section>

      <Section title="Removing content">
        <p>
          We may remove any bouquet or turn off its link, without notice, if it breaks these terms or could harm someone.
          If you see a bouquet that should not be here, tell us (see Contact below).
        </p>
      </Section>

      <Section title="Artwork and design">
        <p>
          The artwork and design of the site belong to Bouquet of Love. You may use them to make and share bouquets, but
          please do not copy or resell them.
        </p>
      </Section>

      <Section title="No guarantees">
        <p>
          We do not promise that the site will be free of errors or interruptions. Keep your own copy of anything you
          cannot afford to lose. To the extent the law allows, we are not responsible for losses that come from using the
          site or from content made by other people.
        </p>
      </Section>

      <Section title="Privacy">
        <p>
          How we handle your information is explained in the{" "}
          <Link href="/privacy" className="font-medium text-rose-600 underline">
            Privacy Policy
          </Link>
          .
        </p>
      </Section>

      <Section title="Changes">
        <p>We may update these terms. The date at the top shows when they last changed. Using the site after that means you accept the new version.</p>
      </Section>

      <ContactSection />
    </LegalPage>
  );
}

import LegalPage, { Section, List, ContactSection } from "@/components/LegalPage";

export const metadata = {
  title: "Privacy Policy | BouquetofLove",
  description: "What Bouquet of Love keeps when you make a bouquet, who can see it, and how to ask for it to be removed.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 7, 2026"
      intro="Bouquet of Love lets you build a digital bouquet, add a letter, photos and a voice message, and share it with a link. This page explains what we keep and who can see it."
    >
      <Section title="What you give us">
        <List
          items={[
            "The bouquet you make: your flower, wrapper, ribbon, envelope, card, background and music choices, the names you type in the To and From fields, your letter, your photos and your voice message.",
            "The recipient’s email address, only if you use the Send email button. It goes to our email provider to deliver one message. It is not saved in your bouquet or in the link.",
            "We do not ask you to create an account, and we do not ask for your own email address, phone number or payment details.",
          ]}
        />
      </Section>

      <Section title="How your bouquet is stored and shared">
        <List
          items={[
            "When you finish, your bouquet is saved online so its short link works. Photos and voice messages are stored as files together with it.",
            "Anyone who has the link can open the bouquet, including the letter, photos and voice message. The link is long and hard to guess, but it is not protected by a password. Share it only with people you trust.",
            "If a bouquet cannot be saved online, it may be placed inside a long link instead. Anyone with that link can read it too.",
          ]}
        />
      </Section>

      <Section title="Photos and voice messages">
        <List
          items={[
            "Photos are resized in your browser before they are uploaded, and hidden details such as the GPS location are removed from the uploaded copy.",
            "The microphone is used only while you record. A recording is uploaded only if you keep it in your bouquet, and you can remove it before you finish.",
            "Please add photos and voices only of people who are okay with it. See the Terms of Use.",
          ]}
        />
      </Section>

      <Section title="Services we use">
        <p>
          Hosting and file storage are provided by Vercel, and email delivery by Resend. They process data for us so the
          site can run, and they may keep standard technical logs such as IP addresses. We do not sell your data and we do
          not use your content for advertising.
        </p>
      </Section>

      <Section title="Spam protection">
        <p>
          To stop abuse, we briefly use your IP address to limit how often the site can be used, for example how many
          emails or uploads can be sent in a minute. We do not use it to identify you.
        </p>
      </Section>

      <Section title="How long we keep things">
        <p>
          Bouquets are kept so that their links keep working. We may delete a bouquet that breaks the Terms of Use, and we
          will remove a bouquet if you ask us to and send us its link.
        </p>
      </Section>

      <Section title="Your choices">
        <List
          items={[
            "Remove a photo or voice message at any time before you finish your bouquet.",
            "Ask us to delete a bouquet by sending us its link (see Contact below).",
          ]}
        />
      </Section>

      <Section title="Children">
        <p>
          Bouquet of Love is not meant for children under 13. If a child under 13 made a bouquet, tell us and we will
          remove it.
        </p>
      </Section>

      <Section title="Changes">
        <p>We may update this policy. The date at the top shows when it last changed.</p>
      </Section>

      <ContactSection />
    </LegalPage>
  );
}

import { SiteLink } from "../../shared/Site/SiteLink";
import { ContactLink, LegalPage } from "./LegalPage";

export function TermsOfUse() {
  return (
    <LegalPage title='Terms of use' updated='December 24, 2026'>
      <p>
        These are the rules for using Wanderly, a free group trip planner made by one independent developer
        (&ldquo;we&rdquo; on this page). By creating an account, joining as a guest or using the app, you agree to them.
        If you don&apos;t agree, please don&apos;t use Wanderly.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>You need to be at least 13 to use Wanderly.</li>
        <li>Use your own email address, and keep your password to yourself.</li>
        <li>You&apos;re responsible for what happens under your account. Tell us if you think someone else is using it.</li>
      </ul>

      <h2>Groups and codes</h2>
      <p>
        Anyone with a group&apos;s code can view its trips, expenses and payment details, even without an account. Share
        it with care. The person who created a trip can delete it, and a group&apos;s owner can delete the whole group.
        Either one is then gone for everyone.
      </p>

      <h2>Expenses and payments</h2>
      <p>
        Wanderly keeps track of who paid and who owes. It isn&apos;t a bank or a payment service, and it never holds or
        sends money. Marking a payment as settled only updates the record. Check the amount and the account details
        before you pay someone, and sort out any disagreement with your group directly.
      </p>

      <h2>What you add</h2>
      <p>
        Your content stays yours. You let us store it and show it to the people in your group so the app can work, and
        reviews you post are shown publicly. Only add content you have the right to share, and only add other
        people&apos;s details if they&apos;re fine with it.
      </p>

      <h2>Fair use</h2>
      <p>Please don&apos;t:</p>
      <ul>
        <li>break the law, or harass or cheat other people</li>
        <li>try to get into accounts, groups or data that aren&apos;t yours</li>
        <li>overload, scrape or attack Wanderly, or get around its limits and bot checks</li>
        <li>upload harmful files, or post spam or fake reviews</li>
      </ul>
      <p>We may remove content, or suspend or close an account, when these rules are broken.</p>

      <h2>Travel plans</h2>
      <p>
        Wanderly helps you organise a trip, but it doesn&apos;t book anything or check that times, places and prices are
        right. Confirm the important details with the airline, hotel or venue.
      </p>

      <h2>Other services</h2>
      <p>
        Wanderly relies on other companies, listed in the <SiteLink href='/privacy'>privacy policy</SiteLink>, and links
        to services such as Google Maps. Their own terms apply when you use them.
      </p>

      <h2>No guarantees</h2>
      <p>
        Wanderly is free and provided as it is. It may change, have bugs, go offline or shut down, and we can&apos;t
        promise that your data will always be available. Keep your own copy of anything important.
      </p>

      <h2>Our responsibility</h2>
      <p>
        As far as the law allows, we aren&apos;t responsible for losses that come from using Wanderly, such as missed
        bookings, wrong amounts, payments between members or lost data. Nothing here takes away rights the law gives
        you.
      </p>

      <h2>Leaving</h2>
      <p>
        You can stop using Wanderly at any time. To delete your account, email <ContactLink />. The{" "}
        <SiteLink href='/privacy'>privacy policy</SiteLink> explains what is removed and what stays with your group.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms, and we&apos;ll change the date at the top when we do. If you keep using Wanderly
        after that, the new version applies. Questions go to <ContactLink />.
      </p>
    </LegalPage>
  );
}

import { SiteLink } from "../../shared/Site/SiteLink";
import { ContactLink, LegalPage } from "./LegalPage";

/** Describes what the app really does: update it when a feature stores, shares or tracks something new. */
export function PrivacyPolicy() {
  return (
    <LegalPage title='Privacy policy' updated='December 25, 2026'>
      <p>
        Wanderly is a free app for planning trips with a group. It&apos;s made by one independent developer, and
        &ldquo;we&rdquo; on this page means that developer. This is what Wanderly collects, who can see it and what you
        can do about it. If something isn&apos;t clear, email <ContactLink />.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <b>Your account.</b> Your name, email address and profile photo if you have one. If you sign up with a
          password, we store it in protected form and can&apos;t read it. If you
          continue with Google, we get your name, email address and photo from Google. We also keep when you last signed
          in.
        </li>
        <li>
          <b>Your profile.</b> Anything you choose to add, such as a short bio, your travel style, or how you heard
          about Wanderly.
        </li>
        <li>
          <b>Your trips.</b> Groups, trips, activities, places, notes, whether you&apos;re coming on a trip, ideas and votes,
          expenses, who owes what, and payments marked as settled. Budgets saved before we removed that feature are still stored with their trip.
        </li>
        <li>
          <b>Payment details you add to an expense.</b> A bank or e-wallet name, account name, account number or QR
          image, so your group can pay you back. Wanderly doesn&apos;t move money, and never asks for card numbers or
          banking passwords.
        </li>
        <li>
          <b>Other people&apos;s names.</b> You can split an expense with someone who has no account by typing their
          name. Please only add people who are fine with that.
        </li>
        <li>
          <b>Photos you upload.</b> Your profile photo, payment QR codes and cover photos of groups and trips. We
          remove hidden details from them, such as where a photo was taken, before storing them.
        </li>
        <li>
          <b>Reviews.</b> The rating, comment and name you post on the reviews page are public.
        </li>
        <li>
          <b>Technical data.</b> Your IP address, browser and device type, the pages you visit, and error logs. We use
          these to keep Wanderly running, limit abuse and see which pages get used.
        </li>
      </ul>

      <h2>How we use it</h2>
      <p>
        To run Wanderly: signing you in, showing your trips to your group, working out splits, sending in-app
        notifications, stopping bots and fixing problems. We email you about your account: a welcome when you join and a
        password reset when you ask for one. Rarely, we also send news about Wanderly. Every news email has an unsubscribe
        link, and using it doesn&apos;t stop account emails. We don&apos;t sell your information or show ads.
      </p>

      <h2>Who can see your trips</h2>
      <ul>
        <li>
          Members of a group can see everything in it, including names, cover photos, who is coming on a trip, ideas,
          expenses and payment details. They can&apos;t see who voted for an idea, only how many did.
        </li>
        <li>
          <b>Anyone with the group code can view the group without an account.</b> They can&apos;t change anything, but
          they can see its cover photos, trips, who is coming, ideas, expenses and payment details. Share the code only
          with people you trust.
        </li>
        <li>
          When a trip is over, a member can share its recap as an image: the group&apos;s name, the trip&apos;s picture,
          name and dates, how many people went and, unless they switch it off, what was spent. It names no members. It is
          made on their device, and where it goes is up to them.
        </li>
        <li>Uploaded images can be opened by anyone who has the image&apos;s direct link.</li>
        <li>The developer can access stored data when that&apos;s needed to run Wanderly, fix a problem or help you.</li>
      </ul>

      <h2>Services we rely on</h2>
      <p>These companies process data so that Wanderly can work. Some of them may store it outside your country.</p>
      <ul>
        <li>
          <b>Google</b> for signing in with a Google account. We used Google Firebase for all sign-ins before December
          2026. It still holds those older accounts while we finish moving off it, so people stay signed in.
        </li>
        <li>
          <b>Vercel</b> for hosting the app and counting page visits.
        </li>
        <li>
          <b>Neon</b> for the database.
        </li>
        <li>
          <b>Cloudflare</b> for storing the images you upload.
        </li>
        <li>
          <b>Cloudinary</b> for older images, until they are moved to Cloudflare.
        </li>
        <li>
          <b>Ably</b> for live updates in your groups, for members and guests. It gets the internal IDs of the group,
          the item that changed and your account (or, for guests, the random ID kept in your browser), plus connection
          details such as your IP address. It doesn&apos;t get names, amounts or payment details.
        </li>
        <li>
          <b>Resend</b> for sending emails. It gets your email address and what the email says, including your first name.
          For news, it also keeps a list of names and email addresses, and who has unsubscribed.
        </li>
        <li>
          <b>Upstash</b> for limiting repeated requests, using your IP address, account ID or a scrambled form
          of your email address.
        </li>
        <li>
          <b>Cloudflare Turnstile</b> for the bot check when you sign up or post a review. It looks at signals from your
          browser and your IP address.
        </li>
      </ul>
      <p>
        If you open an activity&apos;s location, it opens in Google Maps, under Google&apos;s own policy. We may also
        share information if the law requires it.
      </p>

      <h2>Cookies and browser storage</h2>
      <p>
        A cookie keeps you signed in. Your browser also stores a group invite you&apos;re in the middle of accepting, and, for
        guests, the group code, the name you typed and a random ID used for live updates. You can block or clear these in your browser, though you may have to sign in again.
      </p>

      <h2>Keeping and deleting your data</h2>
      <ul>
        <li>We keep your data while you have an account. You can edit or remove most of it in the app.</li>
        <li>
          To delete your account, email <ContactLink /> from the address you signed up with. Your account, profile,
          memberships and notifications are removed, and so is your entry on the news list.
        </li>
        <li>
          Trips and expenses you shared with others stay, so their records still add up, and your name stays on those
          expenses and payments. A group you own passes to another member, or is deleted if you were the only one in it.
        </li>
        <li>
          When you leave a group or delete your account, your answers and votes on trips that haven&apos;t started are
          removed. On trips that have, your answers stay with your name and your votes still count. If you deleted your
          account, those votes are no longer linked to you. Ideas you added stay with your name on every trip.
        </li>
        <li>
          When you replace or remove a photo, or delete what it belongs to, the stored image is deleted too. Copies can
          stay cached for up to a day.
        </li>
        <li>
          A photo you uploaded but never saved may remain, and so may the original of an older image we have moved. Email
          us if you want yours deleted.
        </li>
        <li>You can also ask for a copy of your data, or ask us to correct it.</li>
      </ul>

      <h2>Security</h2>
      <p>
        Connections to Wanderly are encrypted and access to groups is checked on our server. No service is perfectly
        secure, so use a password you don&apos;t use anywhere else.
      </p>

      <h2>Children</h2>
      <p>
        Wanderly isn&apos;t meant for children under 13. If you think a child has made an account, email us and
        we&apos;ll remove it.
      </p>

      <h2>Changes</h2>
      <p>
        When this policy changes, we&apos;ll update the date at the top. If it&apos;s a big change, we&apos;ll say so in
        the app too. See also the <SiteLink href='/terms'>terms of use</SiteLink>.
      </p>
    </LegalPage>
  );
}

import { profile } from "@/content/profile";
import { ContactForm } from "@/components/contact-form";
import { Github, Linkedin } from "@/components/icons";
import { Section } from "@/components/ui";

export function Contact() {
  // Read on the server so the key itself never reaches the client.
  const emailEnabled = Boolean(process.env.RESEND_API_KEY);

  return (
    <Section
      index="06"
      title="Contact"
      id="contact"
      aside="open to roles"
    >
      <div className="grid gap-10 sm:grid-cols-[1fr_14rem] sm:gap-12">
        <div>
          <p className="mb-6 max-w-xl text-sm leading-relaxed text-fg-muted">
            If you&rsquo;re building something with LLMs in production — agents,
            retrieval, evaluation, inference — I&rsquo;d like to hear about it.
          </p>
          <ContactForm email={profile.email} emailEnabled={emailEnabled} />
        </div>

        <aside className="space-y-5 sm:border-l sm:border-rule sm:pl-8">
          <div>
            <p className="label">Direct</p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-1.5 block break-all font-mono text-xs text-fg underline decoration-rule-strong underline-offset-4 transition-colors hover:decoration-accent"
            >
              {profile.email}
            </a>
          </div>

          <div>
            <p className="label">Based in</p>
            <p className="mt-1.5 font-mono text-xs text-fg-muted">
              {profile.location}
            </p>
          </div>

          <div>
            <p className="label">Elsewhere</p>
            <ul className="mt-2 space-y-2">
              <li>
                <a
                  href={profile.links.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 font-mono text-xs text-fg-muted transition-colors hover:text-fg"
                >
                  <Github className="size-3.5" />
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 font-mono text-xs text-fg-muted transition-colors hover:text-fg"
                >
                  <Linkedin className="size-3.5" />
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </Section>
  );
}

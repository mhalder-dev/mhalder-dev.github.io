import { EMAIL, LINKS } from "@/lib/content";
import { IconLink } from "./icon";

export const Contact = () => (
  <p className="icon-row">
    <IconLink name="email" label="Email" href={`mailto:${EMAIL}`} />
    <IconLink name="scholar" label="Google Scholar" href={LINKS.scholar} />
    <IconLink name="github" label="GitHub" href={LINKS.github} />
    <IconLink name="linkedin" label="LinkedIn" href={LINKS.linkedin} />
  </p>
);

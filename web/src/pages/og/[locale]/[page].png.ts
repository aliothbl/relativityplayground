import type { APIRoute, GetStaticPaths } from "astro";
import { LOCALES, type Locale } from "../../../lib/locales";
import { renderOgImage } from "../../../lib/og";
import { PAGE_IDS, type PageId, pageText } from "../../../lib/pages";
import { m } from "../../../paraglide/messages.js";

export const getStaticPaths = (() =>
  LOCALES.flatMap((locale) => PAGE_IDS.map((page) => ({ params: { locale, page } })))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const locale = params["locale"] as Locale;
  const { title, description } = pageText(params["page"] as PageId, locale);
  const png = await renderOgImage(m.site_name({}, { locale }), title, description);
  return new Response(png, { headers: { "Content-Type": "image/png" } });
};

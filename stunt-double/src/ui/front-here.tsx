"use client";
import { Front } from "./front";

/** The website when there is a server behind it. */
export const FrontHere = () => <Front source={(f) => ({ film: `/films/${f}.mp4`, still: `/films/${f}.jpg` })} startHref="/make" nav={<a href="/sign-in">Sign in</a>} nightly />;

// The featured sample bouquet: seven purple roses with baby's breath and eucalyptus only.
// Shared by the landing page (hero) and /sample (white page used to export the favicon images).
export const SAMPLE_BOUQUET = {
  flowers: Array.from({ length: 7 }, () => ({ type: "rose", color: "#a855f7" })),
  fillers: ["babysbreath", "eucalyptus"],
  wrapper: "kraft",
  wrapperStyle: "layered",
  ribbon: "#ffffff",
  ribbonStyle: "satin",
  hearts: false,
  extra: "none",
};

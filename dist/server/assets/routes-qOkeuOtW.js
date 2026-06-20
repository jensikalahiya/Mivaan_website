import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowLeft, ArrowRight, ArrowUpRight, Building2, CheckCircle2, Code2, Cpu, Facebook, GraduationCap, HeartPulse, Hotel, Instagram, Landmark, Mail, MapPin, Megaphone, MessageCircle, MousePointerClick, Palette, Phone, Rocket, Share2, ShoppingCart, Store } from "lucide-react";
//#region src/routes/index.tsx?tsr-split=component
var LOGO_ASSETS = {
	mark: "/PNG/Mivaan%20Only%20Logo.png",
	lockupLight: "/PNG/Mivaan%20Light%20Side%20Logo.png",
	lockupDark: "/PNG/Mivaan%20Black%20Side%20Logo.png",
	stackedLight: "/PNG/Mivaan%20Light%20Logo.png",
	stackedDark: "/PNG/Mivaan%20Black%20Logo.png",
	wordmarkLight: "/PNG/Mivaan%20Name%20Light%20Logo.png",
	wordmarkDark: "/PNG/Mivaan%20Name%20Black%20Logo.png"
};
function Reveal({ children, delay = 0, className = "", as: As = "div" }) {
	const ref = useRef(null);
	const [shown, setShown] = useState(false);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const io = new IntersectionObserver(([e]) => {
			if (e.isIntersecting) {
				setShown(true);
				io.disconnect();
			}
		}, { threshold: .15 });
		io.observe(el);
		return () => io.disconnect();
	}, []);
	return /* @__PURE__ */ jsx(As, {
		ref,
		style: { animationDelay: `${delay}ms` },
		className: `${shown ? "animate-fade-up" : "opacity-0"} ${className}`,
		children
	});
}
function Logo({ className = "", imageClassName = "h-10 sm:h-11" }) {
	return /* @__PURE__ */ jsx("a", {
		href: "#home",
		"aria-label": "MIVAAN home",
		className: `inline-flex items-center group ${className}`,
		children: /* @__PURE__ */ jsx("img", {
			src: LOGO_ASSETS.lockupLight,
			alt: "MIVAAN Digital Solutions",
			decoding: "async",
			className: `${imageClassName} w-auto max-w-[185px] object-contain drop-shadow-[0_0_22px_rgba(227,6,19,0.22)] transition duration-500 group-hover:scale-[1.03]`
		})
	});
}
function Nav() {
	const [scrolled, setScrolled] = useState(false);
	const [open, setOpen] = useState(false);
	useEffect(() => {
		const on = () => setScrolled(window.scrollY > 24);
		on();
		window.addEventListener("scroll", on, { passive: true });
		return () => window.removeEventListener("scroll", on);
	}, []);
	const links = [
		["Home", "#home"],
		["Services", "#services"],
		["Work", "#work"],
		["Process", "#process"],
		["About", "#about"],
		["Contact", "#contact"]
	];
	return /* @__PURE__ */ jsxs("header", {
		className: `fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "bg-black/80 backdrop-blur-xl border-b border-[#E30613]/40" : "bg-transparent border-b border-transparent"}`,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "page-shell flex items-center justify-between py-4",
			children: [
				/* @__PURE__ */ jsx(Logo, {}),
				/* @__PURE__ */ jsx("nav", {
					className: "hidden lg:flex items-center gap-9",
					children: links.map(([l, h]) => /* @__PURE__ */ jsx("a", {
						href: h,
						className: "relative text-sm text-[#B3B3B3] hover:text-white transition-colors duration-300 after:absolute after:left-0 after:-bottom-1.5 after:h-px after:w-0 after:bg-[#E30613] after:transition-all after:duration-500 hover:after:w-full",
						children: l
					}, h))
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ jsxs("a", {
						href: "#contact",
						className: "hidden sm:inline-flex items-center gap-2 rounded-full bg-[#E30613] px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_40px_-10px_#E30613] hover:shadow-[0_0_60px_-5px_#E30613] hover:scale-[1.03] transition-all duration-300",
						children: ["Start a Project", /* @__PURE__ */ jsx("span", {
							"aria-hidden": true,
							children: "→"
						})]
					}), /* @__PURE__ */ jsx("button", {
						"aria-label": "Menu",
						onClick: () => setOpen((v) => !v),
						className: "lg:hidden grid h-10 w-10 place-items-center rounded-md border border-white/15",
						children: /* @__PURE__ */ jsxs("span", {
							className: "relative block h-3 w-5",
							children: [/* @__PURE__ */ jsx("span", { className: `absolute left-0 top-0 h-px w-full bg-white transition-all ${open ? "translate-y-1.5 rotate-45" : ""}` }), /* @__PURE__ */ jsx("span", { className: `absolute left-0 bottom-0 h-px w-full bg-white transition-all ${open ? "-translate-y-1 -rotate-45" : ""}` })]
						})
					})]
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: `lg:hidden overflow-hidden transition-[max-height,opacity] duration-500 ${open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"} bg-black/95 border-t border-white/10`,
			children: /* @__PURE__ */ jsxs("div", {
				className: "px-6 py-6 flex flex-col gap-4",
				children: [links.map(([l, h]) => /* @__PURE__ */ jsx("a", {
					href: h,
					onClick: () => setOpen(false),
					className: "text-lg font-display text-white",
					children: l
				}, h)), /* @__PURE__ */ jsx("a", {
					href: "#contact",
					onClick: () => setOpen(false),
					className: "mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-[#E30613] px-5 py-2.5 text-sm font-medium text-white",
					children: "Start a Project →"
				})]
			})
		})]
	});
}
function Hero() {
	const networkCards = [
		{
			title: "Website Design",
			value: "Fast websites",
			position: "left-[3%] top-[7%] sm:left-[5%]"
		},
		{
			title: "Lead Funnels",
			value: "More enquiries",
			position: "left-[3%] top-1/2 -translate-y-1/2 sm:left-[5%]"
		},
		{
			title: "Google Ads",
			value: "Search intent",
			position: "bottom-[7%] left-[3%] sm:left-[5%]"
		},
		{
			title: "Meta Ads",
			value: "Demand capture",
			position: "right-[3%] top-[7%] sm:right-[5%]"
		},
		{
			title: "Landing Pages",
			value: "Higher conversion",
			position: "right-[3%] top-1/2 -translate-y-1/2 sm:right-[5%]"
		},
		{
			title: "Social Media",
			value: "Brand momentum",
			position: "bottom-[7%] right-[3%] sm:right-[5%]"
		}
	];
	const spiderPaths = [
		"M128 112 L220 112 L318 236 L380 280",
		"M128 280 L268 280 L380 280",
		"M128 448 L222 448 L318 324 L380 280",
		"M632 112 L540 112 L442 236 L380 280",
		"M632 280 L492 280 L380 280",
		"M632 448 L538 448 L442 324 L380 280"
	];
	return /* @__PURE__ */ jsxs("section", {
		id: "home",
		className: "relative min-h-screen overflow-hidden bg-[#0A0A0A] grain",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "absolute inset-0 -z-10",
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "absolute inset-0 opacity-[0.18]",
					style: {
						backgroundImage: "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
						backgroundSize: "64px 64px",
						maskImage: "radial-gradient(ellipse at 50% 40%, #000 30%, transparent 75%)"
					}
				}),
				/* @__PURE__ */ jsx("div", { className: "absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full bg-[#E30613]/25 blur-[160px]" }),
				/* @__PURE__ */ jsx("div", { className: "absolute -bottom-32 -left-32 h-[500px] w-[500px] rounded-full bg-[#E30613]/10 blur-[140px]" }),
				/* @__PURE__ */ jsx("div", { className: "absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E30613]/10" })
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "page-shell relative z-10 flex min-h-screen flex-col justify-center pb-16 pt-28 sm:pb-20 sm:pt-32",
			children: /* @__PURE__ */ jsxs("div", {
				className: "grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] xl:gap-16",
				children: [/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsx(Reveal, {
						delay: 120,
						children: /* @__PURE__ */ jsxs("h1", {
							className: "font-display max-w-5xl text-balance text-[clamp(2.65rem,13vw,6.75rem)] text-white",
							children: [
								"Marketing that turns attention into",
								" ",
								/* @__PURE__ */ jsx("span", {
									className: "block text-[#E30613]",
									children: "qualified leads."
								})
							]
						})
					}),
					/* @__PURE__ */ jsx(Reveal, {
						delay: 220,
						className: "mt-6 max-w-2xl sm:mt-8",
						children: /* @__PURE__ */ jsx("p", {
							className: "text-base leading-relaxed text-[#B3B3B3] sm:text-lg md:text-xl",
							children: "MIVAAN builds campaign funnels, landing pages, social content and websites that help ambitious brands grow with clarity, consistency and measurable results."
						})
					}),
					/* @__PURE__ */ jsxs(Reveal, {
						delay: 320,
						className: "mt-8 flex flex-wrap items-center gap-3 sm:mt-10 sm:gap-4",
						children: [/* @__PURE__ */ jsxs("a", {
							href: "#contact",
							className: "group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#E30613] px-6 py-3.5 text-sm font-medium text-white shadow-[0_0_60px_-15px_#E30613] transition-all duration-500 hover:scale-[1.03] hover:shadow-[0_0_80px_-5px_#E30613] sm:w-auto sm:px-7 sm:py-4",
							children: ["Start a Project", /* @__PURE__ */ jsx(ArrowUpRight, {
								className: "h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
								"aria-hidden": true
							})]
						}), /* @__PURE__ */ jsx("a", {
							href: "#services",
							className: "inline-flex w-full items-center justify-center gap-3 rounded-full border border-white/20 bg-white/[0.02] px-6 py-3.5 text-sm font-medium text-white transition-all duration-300 hover:bg-white/[0.06] sm:w-auto sm:px-7 sm:py-4",
							children: "See Growth Services"
						})]
					})
				] }), /* @__PURE__ */ jsxs(Reveal, {
					delay: 260,
					className: "relative min-h-[410px] sm:min-h-[540px] lg:min-h-[620px]",
					children: [/* @__PURE__ */ jsx("div", { className: "absolute inset-0 rounded-full bg-[#E30613]/14 blur-[130px]" }), /* @__PURE__ */ jsxs("div", {
						className: "growth-spider relative mx-auto min-h-[410px] max-w-[760px] overflow-visible sm:min-h-[540px] lg:min-h-[620px]",
						children: [
							/* @__PURE__ */ jsxs("svg", {
								"aria-hidden": "true",
								className: "absolute inset-0 h-full w-full",
								viewBox: "0 0 760 560",
								preserveAspectRatio: "none",
								children: [spiderPaths.map((path) => /* @__PURE__ */ jsx("path", {
									d: path,
									className: "spider-line"
								}, `base-${path}`)), spiderPaths.map((path, index) => /* @__PURE__ */ jsx("path", {
									d: path,
									className: "spider-light",
									style: { animationDelay: `${index * .38}s` },
									pathLength: 1
								}, `light-${path}`))]
							}),
							/* @__PURE__ */ jsx("div", {
								className: "absolute left-1/2 top-1/2 z-20 w-[116px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E30613]/55 bg-black/90 px-3 py-7 text-center shadow-[0_0_60px_-16px_#E30613] animate-spider-node sm:w-[230px] sm:px-8 sm:py-12",
								children: /* @__PURE__ */ jsx("div", {
									className: "font-display text-lg leading-none text-white sm:text-3xl",
									children: "Business Growth"
								})
							}),
							networkCards.map((card, index) => {
								return /* @__PURE__ */ jsxs("div", {
									className: `group absolute z-20 h-[76px] w-[94px] overflow-hidden border border-white/12 bg-[#0A0A0A]/90 shadow-[0_22px_70px_-48px_#E30613] transition duration-500 hover:border-[#E30613]/55 sm:h-[128px] sm:w-[168px] ${card.position}`,
									style: { clipPath: "polygon(0 0, calc(100% - 34px) 0, 100% 30px, 100% 100%, 0 100%)" },
									children: [
										/* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-br from-white/[0.14] via-white/[0.035] to-transparent" }),
										/* @__PURE__ */ jsx("div", { className: "absolute -left-8 top-0 h-full w-14 rotate-12 bg-white/10 blur-sm" }),
										/* @__PURE__ */ jsxs("div", {
											className: "absolute left-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full bg-black/55 sm:left-3 sm:top-3 sm:h-9 sm:w-9",
											children: [/* @__PURE__ */ jsx("span", {
												className: "absolute inset-0 rounded-full border border-white/15 border-t-[#E30613] border-r-[#E30613] animate-service-spin",
												style: { animationDelay: `${index * -220}ms` }
											}), /* @__PURE__ */ jsx("span", { className: "h-1.5 w-1.5 rounded-full bg-[#E30613] shadow-[0_0_16px_#E30613]" })]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "absolute inset-x-1.5 bottom-1.5 rounded-md border border-white/10 bg-white/[0.05] p-1.5 backdrop-blur sm:inset-x-4 sm:bottom-4 sm:p-3",
											children: [/* @__PURE__ */ jsx("div", {
												className: "text-[9px] font-medium leading-tight text-white sm:text-sm",
												children: card.title
											}), /* @__PURE__ */ jsx("div", {
												className: "mt-1 hidden text-[10px] uppercase tracking-[0.14em] text-[#B3B3B3] sm:block",
												children: card.value
											})]
										})
									]
								}, card.title);
							}),
							/* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute left-1/2 top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black shadow-[0_0_28px_#E30613]" }),
							/* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-x-8 bottom-7 z-10 h-px bg-gradient-to-r from-transparent via-[#E30613]/50 to-transparent" })
						]
					})]
				})]
			})
		})]
	});
}
function Marquee() {
	const items = [
		"Brand Systems",
		"Performance Marketing",
		"UI/UX Design",
		"Website Design",
		"Motion & Identity",
		"SEO & Analytics"
	];
	return /* @__PURE__ */ jsx("div", {
		className: "relative overflow-hidden border-y border-white/10 py-6 bg-black",
		children: /* @__PURE__ */ jsx("div", {
			className: "flex w-max animate-marquee gap-16",
			children: [
				...items,
				...items,
				...items
			].map((t, i) => /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-16 font-display text-2xl md:text-3xl text-white/70",
				children: [t, /* @__PURE__ */ jsx("span", { className: "h-1.5 w-1.5 rounded-full bg-[#E30613]" })]
			}, i))
		})
	});
}
function Services() {
	const [activeService, setActiveService] = useState(0);
	const items = [
		{
			n: "01",
			t: "Digital Marketing",
			d: "Revenue-focused campaigns and funnels built to turn attention into qualified conversations.",
			icon: Megaphone,
			image: "/digital-marketing.png",
			line: "Ads, funnels and promotion systems for measurable growth.",
			tags: [
				"Google Ads",
				"Meta Ads",
				"Lead Generation",
				"Brand Promotion",
				"Funnel Strategy"
			]
		},
		{
			n: "02",
			t: "Website Design",
			d: "Sharp, fast, responsive websites that make your brand credible and easy to act on.",
			icon: Code2,
			image: "/website-design.png",
			line: "Strategy, UX and responsive design in one polished build.",
			tags: [
				"Responsive Design",
				"CMS Ready",
				"SEO Structure",
				"Performance"
			]
		},
		{
			n: "03",
			t: "Landing Page Design",
			d: "Campaign pages designed around one action, one message and a clean conversion path.",
			icon: MousePointerClick,
			image: "/landing-page-design.png",
			line: "Launch pages for offers, lead magnets, events and paid campaigns.",
			tags: [
				"Offer Framing",
				"A/B Ready",
				"Lead Capture",
				"Conversion Copy"
			]
		},
		{
			n: "04",
			t: "Graphic Design",
			d: "Visual assets that make every post, campaign and pitch feel unmistakably on-brand.",
			icon: Palette,
			image: "/graphic-design.png",
			line: "Creative production for launches, ads, decks and daily brand touchpoints.",
			tags: [
				"Ad Creatives",
				"Brand Kits",
				"Social Posts",
				"Sales Collateral"
			]
		},
		{
			n: "05",
			t: "Social Media Management",
			d: "Consistent content systems for brands that need to show up with clarity and momentum.",
			icon: Share2,
			image: "/social-media-management.png",
			line: "Planning, creative direction, publishing and performance feedback.",
			tags: [
				"Content Calendar",
				"Community",
				"Reels & Stories",
				"Reporting"
			]
		}
	];
	return /* @__PURE__ */ jsxs("section", {
		id: "services",
		className: "relative overflow-hidden bg-black py-16 md:py-28",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "pointer-events-none absolute inset-0",
			children: [/* @__PURE__ */ jsx("img", {
				src: LOGO_ASSETS.mark,
				alt: "",
				"aria-hidden": "true",
				loading: "lazy",
				decoding: "async",
				className: "absolute -left-32 top-16 hidden w-[420px] opacity-[0.035] mix-blend-screen lg:block"
			}), /* @__PURE__ */ jsx("div", { className: "absolute right-[-18rem] top-1/3 h-[520px] w-[520px] rounded-full bg-[#E30613]/10 blur-[150px]" })]
		}), /* @__PURE__ */ jsxs("div", {
			className: "page-shell relative",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-end justify-between gap-6 md:gap-10",
					children: [/* @__PURE__ */ jsxs(Reveal, { children: [/* @__PURE__ */ jsx("span", {
						className: "text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]",
						children: "◆ Services"
					}), /* @__PURE__ */ jsxs("h2", {
						className: "font-display mt-4 max-w-6xl text-balance text-[clamp(2.15rem,8vw,5rem)] text-white",
						children: [
							"Growth services",
							" ",
							"with ",
							/* @__PURE__ */ jsx("span", {
								className: "text-[#E30613]",
								children: "brand"
							}),
							" discipline."
						]
					})] }), /* @__PURE__ */ jsx(Reveal, {
						delay: 150,
						className: "max-w-md",
						children: /* @__PURE__ */ jsx("p", {
							className: "leading-relaxed text-[#B3B3B3]",
							children: "Pick one service or combine the whole system: campaigns, websites, landing pages, visuals and social operations built to work together."
						})
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mt-10 flex flex-col gap-4 sm:mt-12 lg:h-[560px] lg:flex-row lg:gap-5",
					children: items.map((s, i) => {
						const Icon = s.icon;
						const isActive = activeService === i;
						return /* @__PURE__ */ jsx(Reveal, {
							delay: i * 80,
							className: `min-h-[260px] min-w-0 transition-[flex] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:min-h-[320px] lg:min-h-0 ${isActive ? "lg:flex-[2.45]" : "lg:flex-[0.62]"}`,
							children: /* @__PURE__ */ jsxs("button", {
								type: "button",
								"aria-expanded": isActive,
								onClick: () => setActiveService(i),
								onFocus: () => setActiveService(i),
								onMouseEnter: () => setActiveService(i),
								onPointerEnter: () => setActiveService(i),
								className: `group relative flex h-full w-full min-w-0 overflow-hidden rounded-lg border text-left transition-all duration-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F9232F] ${isActive ? "border-[#E30613]/70 bg-[#101010] shadow-[0_24px_80px_-50px_#E30613]" : "border-white/10 bg-[#080808] hover:border-[#E30613]/40"}`,
								children: [
									/* @__PURE__ */ jsx("img", {
										src: s.image,
										alt: "",
										"aria-hidden": "true",
										loading: i === 0 ? "eager" : "lazy",
										decoding: "async",
										className: `pointer-events-none absolute inset-0 h-full w-full object-cover transition-all duration-700 ${isActive ? "scale-100 opacity-100 saturate-125" : "scale-110 opacity-80 saturate-75 group-hover:opacity-100 group-hover:saturate-100"}`
									}),
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": true,
										className: `absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[#E30613] transition-transform duration-700 ${isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`
									}),
									/* @__PURE__ */ jsxs("span", {
										className: "relative z-10 flex h-full w-full flex-col p-5 sm:p-7 md:p-9",
										children: [/* @__PURE__ */ jsxs("span", {
											className: "flex items-start justify-between gap-4",
											children: [/* @__PURE__ */ jsx("span", {
												className: "font-display text-sm text-[#E30613]",
												children: s.n
											}), /* @__PURE__ */ jsx("span", {
												className: `grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-all duration-500 ${isActive ? "border-[#E30613]/50 bg-[#E30613] text-white" : "border-white/15 bg-white/[0.03] text-[#E30613]"}`,
												children: /* @__PURE__ */ jsx(Icon, {
													className: "h-5 w-5",
													"aria-hidden": true
												})
											})]
										}), /* @__PURE__ */ jsxs("span", {
											className: "mt-auto block",
											children: [/* @__PURE__ */ jsx("span", {
												className: `block max-w-lg font-display text-white transition-all duration-500 ${isActive ? "text-3xl sm:text-4xl md:text-5xl" : "text-2xl sm:text-3xl lg:text-[1.7rem]"}`,
												children: s.t
											}), /* @__PURE__ */ jsx("span", {
												className: `grid transition-[grid-template-rows,opacity,margin] duration-700 ${isActive ? "mt-6 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"}`,
												children: /* @__PURE__ */ jsxs("span", {
													className: "overflow-hidden",
													children: [
														/* @__PURE__ */ jsx("span", {
															className: "block max-w-xl text-sm leading-relaxed text-[#D8D8D8] sm:text-base",
															children: s.d
														}),
														/* @__PURE__ */ jsxs("span", {
															className: "mt-4 flex items-start gap-2 text-sm text-white/80 sm:mt-5",
															children: [/* @__PURE__ */ jsx(CheckCircle2, {
																className: "h-4 w-4 text-[#E30613]",
																"aria-hidden": true
															}), s.line]
														}),
														/* @__PURE__ */ jsx("span", {
															className: "mt-7 flex flex-wrap gap-2",
															children: s.tags.map((t) => /* @__PURE__ */ jsx("span", {
																className: "rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-xs text-[#D8D8D8]",
																children: t
															}, t))
														})
													]
												})
											})]
										})]
									}),
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": true,
										className: `absolute right-6 top-6 text-[#E30613] transition-all duration-500 ${isActive ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0 group-hover:opacity-100"}`,
										children: /* @__PURE__ */ jsx(ArrowUpRight, { className: "h-8 w-8" })
									})
								]
							})
						}, s.n);
					})
				}),
				/* @__PURE__ */ jsxs(Reveal, {
					delay: 520,
					className: "mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-7 sm:mt-12 sm:pt-8",
					children: [/* @__PURE__ */ jsx("p", {
						className: "max-w-xl text-sm leading-relaxed text-[#B3B3B3]",
						children: "Need the full growth engine? We can combine strategy, creative, campaigns and web into one focused monthly system."
					}), /* @__PURE__ */ jsxs("a", {
						href: "#contact",
						className: "group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#E30613] px-7 py-4 text-sm font-medium text-white shadow-[0_0_60px_-15px_#E30613] transition-all duration-500 hover:scale-[1.03] hover:shadow-[0_0_80px_-5px_#E30613] sm:w-auto",
						children: ["Explore Services", /* @__PURE__ */ jsx(ArrowUpRight, {
							className: "h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
							"aria-hidden": true
						})]
					})]
				})
			]
		})]
	});
}
function Work() {
	const projects = [
		{
			t: "Healthcare Website System",
			c: "Website + SEO",
			tag: "Healthcare",
			result: "Built for patient enquiries with clear service paths and trust signals.",
			metric: "Patient enquiry flow",
			visual: "website",
			span: "md:col-span-2 md:row-span-2",
			h: "h-[520px]"
		},
		{
			t: "Real Estate Lead Page",
			c: "Landing Page",
			tag: "Real Estate",
			result: "Designed for property leads with offer-first copy and fast contact actions.",
			metric: "Property lead capture",
			visual: "landing",
			span: "",
			h: "h-[250px]"
		},
		{
			t: "Social Brand Kit",
			c: "Social Kit",
			tag: "Branding",
			result: "Reusable campaign creatives, post templates and promotional assets.",
			metric: "Campaign-ready assets",
			visual: "social",
			span: "",
			h: "h-[250px]"
		},
		{
			t: "Meta Ads Campaign",
			c: "Meta Ads",
			tag: "Performance",
			result: "Audience testing, campaign visuals and lead-generation funnel.",
			metric: "Audience testing system",
			visual: "ads",
			span: "",
			h: "h-[250px]"
		},
		{
			t: "E-commerce Growth Build",
			c: "Website + campaign",
			tag: "E-commerce",
			result: "Storefront improvements paired with paid traffic and retargeting.",
			metric: "Storefront growth loop",
			visual: "commerce",
			span: "",
			h: "h-[250px]"
		},
		{
			t: "Local Business Growth Story",
			c: "Client success story",
			tag: "Local Business",
			result: "A stronger website, clearer offer and repeatable enquiry system.",
			metric: "Repeat enquiry engine",
			visual: "growth",
			span: "md:col-span-2",
			h: "h-[300px]"
		}
	];
	const railRef = useRef(null);
	const dragRef = useRef({
		active: false,
		moved: false,
		pointerId: -1,
		scrollLeft: 0,
		startX: 0,
		suppressClick: false
	});
	const [dragging, setDragging] = useState(false);
	const scrollProjects = (direction) => {
		const rail = railRef.current;
		if (!rail) return;
		rail.scrollBy({
			left: direction * Math.min(rail.clientWidth * .86, 820),
			behavior: "smooth"
		});
	};
	const handleProjectPointerDown = (event) => {
		const rail = railRef.current;
		if (!rail) return;
		dragRef.current = {
			active: true,
			moved: false,
			pointerId: event.pointerId,
			scrollLeft: rail.scrollLeft,
			startX: event.clientX,
			suppressClick: false
		};
		setDragging(true);
		event.currentTarget.setPointerCapture(event.pointerId);
	};
	const handleProjectPointerMove = (event) => {
		const rail = railRef.current;
		const drag = dragRef.current;
		if (!rail || !drag.active) return;
		const delta = event.clientX - drag.startX;
		if (Math.abs(delta) > 6) drag.moved = true;
		rail.scrollLeft = drag.scrollLeft - delta;
	};
	const endProjectDrag = (event) => {
		const drag = dragRef.current;
		if (event.currentTarget.hasPointerCapture(drag.pointerId)) event.currentTarget.releasePointerCapture(drag.pointerId);
		drag.active = false;
		drag.suppressClick = drag.moved;
		setDragging(false);
		window.setTimeout(() => {
			dragRef.current.suppressClick = false;
		}, 0);
	};
	const renderProjectVisual = (visual) => {
		switch (visual) {
			case "website": return /* @__PURE__ */ jsxs("div", {
				className: "absolute right-4 top-5 z-10 w-[62%] max-w-[210px] origin-top-right rotate-[-5deg] rounded-xl border border-white/15 bg-black/70 p-2 shadow-[0_35px_90px_-50px_#E30613] sm:right-8 sm:top-8 sm:w-[46%] sm:max-w-none sm:min-w-[260px] sm:p-3",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "mb-2 flex gap-1.5 sm:mb-3",
					children: [
						/* @__PURE__ */ jsx("span", { className: "h-1.5 w-1.5 rounded-full bg-[#E30613] sm:h-2 sm:w-2" }),
						/* @__PURE__ */ jsx("span", { className: "h-1.5 w-1.5 rounded-full bg-white/25 sm:h-2 sm:w-2" }),
						/* @__PURE__ */ jsx("span", { className: "h-1.5 w-1.5 rounded-full bg-white/25 sm:h-2 sm:w-2" })
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "space-y-2 sm:space-y-3",
					children: [
						/* @__PURE__ */ jsx("div", { className: "h-14 rounded-lg bg-gradient-to-br from-[#E30613]/80 to-white/10 sm:h-20" }),
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-3 gap-1.5 sm:gap-2",
							children: [
								/* @__PURE__ */ jsx("span", { className: "h-8 rounded bg-white/10 sm:h-12" }),
								/* @__PURE__ */ jsx("span", { className: "h-8 rounded bg-white/10 sm:h-12" }),
								/* @__PURE__ */ jsx("span", { className: "h-8 rounded bg-white/10 sm:h-12" })
							]
						}),
						/* @__PURE__ */ jsx("div", { className: "h-2 w-2/3 rounded-full bg-white/20 sm:h-3" }),
						/* @__PURE__ */ jsx("div", { className: "h-2 w-1/2 rounded-full bg-[#E30613]/50 sm:h-3" })
					]
				})]
			});
			case "landing": return /* @__PURE__ */ jsxs("div", {
				className: "absolute right-4 top-5 z-10 w-28 rounded-xl border border-white/15 bg-black/60 p-2.5 shadow-[0_28px_80px_-48px_#E30613] sm:right-6 sm:top-6 sm:w-36 sm:p-3",
				children: [/* @__PURE__ */ jsx("div", { className: "h-8 rounded-md bg-[#E30613]/70 sm:h-10" }), /* @__PURE__ */ jsxs("div", {
					className: "mt-2 space-y-1.5 sm:mt-3 sm:space-y-2",
					children: [
						/* @__PURE__ */ jsx("span", { className: "block h-2 rounded-full bg-white/25" }),
						/* @__PURE__ */ jsx("span", { className: "block h-2 w-2/3 rounded-full bg-white/15" }),
						/* @__PURE__ */ jsx("span", { className: "block h-6 rounded-md border border-[#E30613]/40 bg-[#E30613]/15 sm:h-8" })
					]
				})]
			});
			case "social": return /* @__PURE__ */ jsx("div", {
				className: "absolute right-4 top-5 z-10 grid w-28 grid-cols-2 gap-1.5 sm:right-6 sm:top-6 sm:w-36 sm:gap-2",
				children: [
					0,
					1,
					2,
					3
				].map((n) => /* @__PURE__ */ jsx("span", { className: `h-12 rounded-lg border border-white/10 sm:h-16 ${n === 0 ? "bg-[#E30613]/80" : "bg-white/10"}` }, n))
			});
			case "ads": return /* @__PURE__ */ jsx("div", {
				className: "absolute right-4 top-5 z-10 flex w-32 gap-2 sm:right-6 sm:top-6 sm:w-40",
				children: [0, 1].map((n) => /* @__PURE__ */ jsxs("div", {
					className: "w-16 rounded-xl border border-white/10 bg-black/55 p-1.5 sm:w-20 sm:p-2",
					children: [
						/* @__PURE__ */ jsx("span", { className: "block h-10 rounded-md bg-[#E30613]/60 sm:h-12" }),
						/* @__PURE__ */ jsx("span", { className: "mt-2 block h-2 rounded-full bg-white/20" }),
						/* @__PURE__ */ jsx("span", { className: "mt-1 block h-2 w-2/3 rounded-full bg-white/10" })
					]
				}, n))
			});
			case "commerce": return /* @__PURE__ */ jsx("div", {
				className: "absolute right-4 top-6 z-10 flex items-end gap-1.5 sm:right-6 sm:top-7 sm:gap-2",
				children: [
					52,
					76,
					48
				].map((height, n) => /* @__PURE__ */ jsx("span", {
					className: `w-10 rounded-lg border border-white/10 sm:w-16 ${n === 1 ? "bg-[#E30613]/70" : "bg-white/10"}`,
					style: { height: `clamp(2rem, ${height}px, 4.75rem)` }
				}, height))
			});
			default: return /* @__PURE__ */ jsx("div", {
				className: "absolute right-4 top-5 z-10 h-20 w-44 rounded-xl border border-white/10 bg-black/55 p-3 sm:right-8 sm:top-8 sm:h-28 sm:w-64 sm:p-4",
				children: /* @__PURE__ */ jsx("div", {
					className: "flex h-full items-end gap-2 sm:gap-3",
					children: [
						35,
						52,
						44,
						72,
						96
					].map((height, n) => /* @__PURE__ */ jsx("span", {
						className: `flex-1 rounded-t ${n === 4 ? "bg-[#E30613]" : "bg-white/15"}`,
						style: { height }
					}, height))
				})
			});
		}
	};
	return /* @__PURE__ */ jsx("section", {
		id: "work",
		className: "relative bg-[#0A0A0A] py-16 md:py-28 grain",
		children: /* @__PURE__ */ jsxs("div", {
			className: "page-shell",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-end justify-between gap-6",
				children: [/* @__PURE__ */ jsxs(Reveal, { children: [
					/* @__PURE__ */ jsx("span", {
						className: "text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]",
						children: "Portfolio / Previous Work"
					}),
					/* @__PURE__ */ jsxs("h2", {
						className: "font-display mt-4 max-w-7xl text-[clamp(2.1rem,7.4vw,5rem)] text-white text-balance",
						children: ["Proof across websites, campaigns and", /* @__PURE__ */ jsx("span", {
							className: "text-[#E30613]",
							children: " creative systems."
						})]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-6 max-w-2xl text-[#B3B3B3] leading-relaxed",
						children: "Explore the kind of work we create for growing brands: website design, landing pages, campaign assets, graphic design systems and success-story focused growth projects."
					})
				] }), /* @__PURE__ */ jsx(Reveal, {
					delay: 120,
					children: /* @__PURE__ */ jsxs("a", {
						href: "#contact",
						className: "text-sm text-[#B3B3B3] hover:text-white transition-colors",
						children: ["Discuss your project", /* @__PURE__ */ jsx(ArrowUpRight, {
							className: "ml-2 inline h-4 w-4",
							"aria-hidden": true
						})]
					})
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "relative mt-10 md:mt-12",
				children: [/* @__PURE__ */ jsx("div", {
					ref: railRef,
					onPointerDown: handleProjectPointerDown,
					onPointerMove: handleProjectPointerMove,
					onPointerUp: endProjectDrag,
					onPointerCancel: endProjectDrag,
					className: `flex snap-x snap-mandatory gap-4 overflow-x-auto pb-7 pr-[10vw] select-none touch-pan-y [scrollbar-width:none] sm:gap-5 sm:pr-[12vw] [&::-webkit-scrollbar]:hidden ${dragging ? "cursor-grabbing scroll-auto" : "cursor-grab scroll-smooth"}`,
					children: projects.map((p, i) => /* @__PURE__ */ jsxs(Reveal, {
						delay: i * 60,
						className: "group relative h-[390px] w-[80vw] max-w-[calc(100vw-4.5rem)] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 bg-[#101010] sm:h-[440px] sm:w-[78vw] sm:max-w-[620px] md:h-[540px] md:w-[58vw] md:max-w-[780px] lg:w-[720px]",
						children: [
							renderProjectVisual(p.visual),
							/* @__PURE__ */ jsx("div", {
								"aria-hidden": true,
								className: "absolute inset-0",
								style: { background: i % 3 === 0 ? "radial-gradient(circle at 30% 30%, #E30613 0%, #1a0008 40%, #000 80%)" : i % 3 === 1 ? "linear-gradient(135deg, #0A0A0A 0%, #1a1a1a 50%, #E30613 140%)" : "conic-gradient(from 210deg at 70% 60%, #E30613, #0A0A0A 40%, #000 70%, #E30613 100%)" }
							}),
							/* @__PURE__ */ jsx("a", {
								href: "#contact",
								"aria-label": `Open preview for ${p.t}`,
								className: "absolute inset-0 z-20",
								draggable: false,
								onClick: (event) => {
									if (dragRef.current.suppressClick) event.preventDefault();
								}
							}),
							/* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),transparent_34%),linear-gradient(0deg,#000_0%,rgba(0,0,0,0.72)_32%,transparent_72%)]" }),
							/* @__PURE__ */ jsx("div", {
								"aria-hidden": true,
								className: "absolute inset-0 opacity-[0.12]",
								style: {
									backgroundImage: "linear-gradient(rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.22) 1px, transparent 1px)",
									backgroundSize: "72px 72px"
								}
							}),
							/* @__PURE__ */ jsxs("span", {
								className: "absolute top-5 right-6 font-display text-sm text-white/40",
								children: ["0", i + 1]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "absolute right-6 top-1/2 z-30 hidden -translate-y-1/2 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-3 text-sm text-white shadow-[0_0_42px_-22px_#E30613] backdrop-blur-xl transition-opacity duration-300 group-hover:opacity-0 md:flex",
								children: [/* @__PURE__ */ jsx(MousePointerClick, {
									className: "h-4 w-4 text-[#E30613]",
									"aria-hidden": true
								}), "Drag"]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "absolute inset-x-0 bottom-0 p-5 sm:p-6 md:p-10",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ jsx("span", { className: "h-1.5 w-1.5 rounded-full bg-[#E30613]" }), /* @__PURE__ */ jsx("span", {
											className: "text-[9px] uppercase tracking-[0.22em] text-[#B3B3B3] sm:text-[10px] sm:tracking-[0.25em]",
											children: p.tag
										})]
									}),
									/* @__PURE__ */ jsx("h3", {
										className: "font-display mt-3 max-w-[13rem] text-[1.7rem] text-white sm:max-w-sm sm:text-3xl md:mt-4 md:max-w-xl md:text-5xl",
										children: p.t
									}),
									/* @__PURE__ */ jsx("p", {
										className: "mt-2 text-sm text-[#B3B3B3]",
										children: p.c
									}),
									/* @__PURE__ */ jsx("div", {
										className: "mt-4 inline-flex max-w-full rounded-full border border-[#E30613]/30 bg-[#E30613]/10 px-3 py-1 text-[9px] uppercase tracking-[0.14em] text-white/80 sm:mt-5 sm:text-[10px] sm:tracking-[0.16em]",
										children: p.metric
									}),
									/* @__PURE__ */ jsx("p", {
										className: "mt-4 max-w-[17rem] text-xs leading-relaxed text-white/75 sm:max-w-sm sm:text-sm md:mt-5 md:max-w-lg md:text-base",
										children: p.result
									})
								]
							}),
							/* @__PURE__ */ jsx("span", {
								className: "absolute left-5 top-5 z-30 grid h-9 w-9 place-items-center rounded-full bg-[#E30613] opacity-90 transition-opacity duration-500 group-hover:opacity-100 sm:left-6 sm:top-6 sm:h-11 sm:w-11 sm:opacity-0",
								children: /* @__PURE__ */ jsx(ArrowUpRight, {
									className: "h-4 w-4 text-white sm:h-5 sm:w-5",
									"aria-hidden": true
								})
							})
						]
					}, p.t))
				}), /* @__PURE__ */ jsxs("div", {
					className: "mt-6 flex items-center justify-between border-t border-white/10 pt-5 md:mt-8 md:pt-6",
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-[10px] uppercase tracking-[0.22em] text-[#B3B3B3] sm:text-xs sm:tracking-[0.25em]",
						children: "Portfolio 01-06"
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-label": "Previous portfolio project",
							onClick: () => scrollProjects(-1),
							className: "grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white transition-colors hover:border-[#E30613]/60 hover:bg-[#E30613] sm:h-12 sm:w-12",
							children: /* @__PURE__ */ jsx(ArrowLeft, {
								className: "h-4 w-4",
								"aria-hidden": true
							})
						}), /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-label": "Next portfolio project",
							onClick: () => scrollProjects(1),
							className: "grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white transition-colors hover:border-[#E30613]/60 hover:bg-[#E30613] sm:h-12 sm:w-12",
							children: /* @__PURE__ */ jsx(ArrowRight, {
								className: "h-4 w-4",
								"aria-hidden": true
							})
						})]
					})]
				})]
			})]
		})
	});
}
function Process() {
	return /* @__PURE__ */ jsx("section", {
		id: "process",
		className: "relative bg-black py-16 md:py-28",
		children: /* @__PURE__ */ jsxs("div", {
			className: "page-shell",
			children: [/* @__PURE__ */ jsxs(Reveal, { children: [/* @__PURE__ */ jsx("span", {
				className: "text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]",
				children: "◆ Our Process"
			}), /* @__PURE__ */ jsxs("h2", {
				className: "font-display mt-4 max-w-7xl text-[clamp(2.1rem,7.2vw,5rem)] text-white text-balance",
				children: [
					"A method built for ",
					/* @__PURE__ */ jsx("span", {
						className: "text-[#E30613]",
						children: "momentum"
					}),
					"."
				]
			})] }), /* @__PURE__ */ jsxs("div", {
				className: "relative mt-10 md:mt-14",
				children: [/* @__PURE__ */ jsx("div", {
					className: "absolute left-0 right-0 top-12 hidden lg:block",
					children: /* @__PURE__ */ jsx("div", { className: "h-px w-full bg-gradient-to-r from-transparent via-[#E30613]/60 to-transparent" })
				}), /* @__PURE__ */ jsx("ol", {
					className: "grid gap-8 sm:gap-10 lg:grid-cols-5 lg:gap-6",
					children: [
						{
							n: "01",
							t: "Discover",
							d: "Workshops, audits, deep research. We map the terrain before we move."
						},
						{
							n: "02",
							t: "Define",
							d: "Strategy, positioning and measurable objectives — a shared north star."
						},
						{
							n: "03",
							t: "Design",
							d: "Brand systems and interface design crafted with editorial discipline."
						},
						{
							n: "04",
							t: "Build",
							d: "Production-ready website design and campaign assets assembled with care."
						},
						{
							n: "05",
							t: "Deploy & Grow",
							d: "Launch, optimize, iterate. Performance compounds with us."
						}
					].map((s, i) => /* @__PURE__ */ jsxs(Reveal, {
						as: "li",
						delay: i * 100,
						className: "relative",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-4 lg:flex-col lg:items-start",
							children: [/* @__PURE__ */ jsx("span", {
								className: "relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#E30613] font-display text-sm text-white shadow-[0_0_30px_-8px_#E30613] sm:h-12 sm:w-12",
								children: s.n
							}), /* @__PURE__ */ jsx("h3", {
								className: "font-display text-xl text-white sm:text-2xl",
								children: s.t
							})]
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-4 text-sm text-[#B3B3B3] leading-relaxed lg:max-w-[200px]",
							children: s.d
						})]
					}, s.n))
				})]
			})]
		})
	});
}
function Counter({ to, suffix = "" }) {
	const ref = useRef(null);
	const [val, setVal] = useState(0);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const io = new IntersectionObserver(([e]) => {
			if (!e.isIntersecting) return;
			io.disconnect();
			const start = performance.now();
			const dur = 1600;
			const tick = (t) => {
				const p = Math.min(1, (t - start) / dur);
				const eased = 1 - Math.pow(1 - p, 3);
				setVal(Math.round(eased * to));
				if (p < 1) requestAnimationFrame(tick);
			};
			requestAnimationFrame(tick);
		}, { threshold: .4 });
		io.observe(el);
		return () => io.disconnect();
	}, [to]);
	return /* @__PURE__ */ jsxs("span", {
		ref,
		children: [val, suffix]
	});
}
function Why() {
	return /* @__PURE__ */ jsx("section", {
		id: "about",
		className: "relative bg-[#0A0A0A] py-16 md:py-28 grain",
		children: /* @__PURE__ */ jsxs("div", {
			className: "page-shell",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "grid gap-10 items-end lg:grid-cols-[1.05fr_0.95fr] lg:gap-20",
					children: [/* @__PURE__ */ jsxs(Reveal, { children: [
						/* @__PURE__ */ jsx("span", {
							className: "text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]",
							children: "About MIVAAN"
						}),
						/* @__PURE__ */ jsxs("h2", {
							className: "font-display mt-4 max-w-6xl text-[clamp(2.1rem,7.2vw,4.5rem)] text-white text-balance",
							children: ["A growth partner for brands that want", /* @__PURE__ */ jsx("span", {
								className: "text-[#E30613]",
								children: " clarity and leads."
							})]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-6 text-[#B3B3B3] leading-relaxed max-w-xl",
							children: "We help businesses build a stronger digital presence through marketing campaigns, websites, landing pages, brand visuals and social systems designed around real business outcomes."
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-5 text-[#D8D8D8] leading-relaxed max-w-xl",
							children: "Our work is built for teams that need more than good-looking assets. They need messaging, funnels and creative execution that can earn attention, generate qualified leads and support long-term brand growth."
						})
					] }), /* @__PURE__ */ jsx(Reveal, {
						delay: 150,
						className: "grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10",
						children: [
							{
								n: 120,
								s: "+",
								l: "Projects shipped"
							},
							{
								n: 32,
								s: "",
								l: "Brands scaled"
							},
							{
								n: 4,
								s: "x",
								l: "Avg. ROAS lift"
							},
							{
								n: 98,
								s: "%",
								l: "Client retention"
							}
						].map((s) => /* @__PURE__ */ jsxs("div", {
							className: "bg-[#0A0A0A] p-5 sm:p-8 md:p-10",
							children: [/* @__PURE__ */ jsx("div", {
								className: "font-display text-4xl text-white sm:text-5xl md:text-6xl",
								children: /* @__PURE__ */ jsx(Counter, {
									to: s.n,
									suffix: s.s
								})
							}), /* @__PURE__ */ jsx("div", {
								className: "mt-3 text-[10px] uppercase tracking-[0.16em] text-[#B3B3B3] sm:text-xs sm:tracking-widest",
								children: s.l
							})]
						}, s.l))
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mt-10 grid gap-4 md:mt-12 md:grid-cols-2 xl:grid-cols-4",
					children: [
						{
							title: "Who we are",
							text: "MIVAAN Digital Solutions is a focused marketing and web studio helping ambitious businesses turn digital attention into trust, enquiries and measurable growth."
						},
						{
							title: "Our mission",
							text: "Our mission is to build clear, conversion-focused digital systems that help brands attract better leads, communicate with consistency and scale with confidence."
						},
						{
							title: "Why clients choose us",
							text: "Clients choose us because we connect strategy, creative design, campaign execution and performance thinking instead of treating each channel as a separate piece."
						},
						{
							title: "Key strengths and experience",
							text: "We bring practical experience across digital marketing, Google and Meta campaigns, landing pages, websites, graphic design and social media management."
						}
					].map((item, index) => /* @__PURE__ */ jsxs(Reveal, {
						delay: index * 80,
						className: "rounded-lg border border-white/10 bg-black/35 p-6 transition-colors duration-500 hover:border-[#E30613]/45 md:p-7",
						children: [/* @__PURE__ */ jsx("div", {
							className: "text-xs uppercase tracking-[0.24em] text-[#E30613]",
							children: item.title
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-4 text-sm leading-relaxed text-[#D8D8D8]",
							children: item.text
						})]
					}, item.title))
				}),
				/* @__PURE__ */ jsx(Reveal, {
					delay: 260,
					className: "mt-8 border-y border-white/10 py-6",
					children: /* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ jsx("span", {
							className: "mr-2 text-xs uppercase tracking-[0.24em] text-[#B3B3B3]",
							children: "Strengths"
						}), [
							"Performance marketing",
							"Lead generation funnels",
							"Conversion-led websites",
							"Landing pages",
							"Brand visuals",
							"Social growth systems"
						].map((strength) => /* @__PURE__ */ jsx("span", {
							className: "rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-medium text-white/85",
							children: strength
						}, strength))]
					})
				})
			]
		})
	});
}
function Industries() {
	const industries = [
		{
			name: "Healthcare",
			icon: HeartPulse,
			strong: true
		},
		{
			name: "Real Estate",
			icon: Building2,
			strong: true
		},
		{
			name: "Education",
			icon: GraduationCap
		},
		{
			name: "E-commerce",
			icon: ShoppingCart,
			strong: true
		},
		{
			name: "Finance",
			icon: Landmark
		},
		{
			name: "Hospitality",
			icon: Hotel,
			strong: true
		},
		{
			name: "Technology & SaaS",
			icon: Cpu,
			strong: true
		},
		{
			name: "Local Businesses",
			icon: Store,
			strong: true
		}
	];
	const leftIndustries = industries.slice(0, 4);
	const rightIndustries = industries.slice(4, 8);
	const industryCard = (industry) => {
		const Icon = industry.icon;
		return /* @__PURE__ */ jsxs("div", {
			className: "group relative min-h-28 overflow-hidden rounded-xl border border-white/10 bg-white/[0.035] p-4 transition-colors duration-500 hover:border-[#E30613]/45 hover:bg-white/[0.06] sm:min-h-36 sm:p-5",
			children: [/* @__PURE__ */ jsx("span", { className: "absolute bottom-0 left-5 right-5 h-0.5 origin-left scale-x-0 bg-[#E30613] transition-transform duration-500 group-hover:scale-x-100" }), /* @__PURE__ */ jsxs("div", {
				className: "flex h-full flex-col justify-between gap-5 sm:gap-6",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-start justify-between gap-4",
					children: [/* @__PURE__ */ jsx("span", {
						className: "grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-white/10 bg-black/55 text-[#E30613] transition duration-500 group-hover:bg-[#E30613] group-hover:text-white sm:h-16 sm:w-16",
						children: /* @__PURE__ */ jsx(Icon, {
							className: "h-6 w-6 sm:h-8 sm:w-8",
							"aria-hidden": true
						})
					}), industry.strong && /* @__PURE__ */ jsx("span", {
						className: "rounded-full border border-[#E30613]/30 bg-[#E30613]/10 px-2 py-1 text-[9px] uppercase tracking-[0.14em] text-[#E30613] sm:px-2.5 sm:text-[10px] sm:tracking-[0.16em]",
						children: "Focus"
					})]
				}), /* @__PURE__ */ jsx("div", {
					className: "font-display text-xl leading-none text-white sm:text-3xl",
					children: industry.name
				})]
			})]
		}, industry.name);
	};
	return /* @__PURE__ */ jsxs("section", {
		className: "relative overflow-hidden bg-black py-16 md:py-28",
		children: [/* @__PURE__ */ jsx("div", { className: "absolute right-[-12rem] top-10 h-[28rem] w-[28rem] rounded-full bg-[#E30613]/10 blur-[130px]" }), /* @__PURE__ */ jsxs("div", {
			className: "page-shell relative",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-end justify-between gap-6 md:gap-8",
				children: [/* @__PURE__ */ jsxs(Reveal, { children: [/* @__PURE__ */ jsx("span", {
					className: "text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]",
					children: "Industries We Serve"
				}), /* @__PURE__ */ jsxs("h2", {
					className: "font-display mt-4 max-w-7xl text-[clamp(2.1rem,7.2vw,5rem)] text-white text-balance",
					children: ["Domain-aware marketing for brands with", /* @__PURE__ */ jsx("span", {
						className: "text-[#E30613]",
						children: " real growth goals."
					})]
				})] }), /* @__PURE__ */ jsx(Reveal, {
					delay: 120,
					className: "max-w-md",
					children: /* @__PURE__ */ jsx("p", {
						className: "text-[#B3B3B3] leading-relaxed",
						children: "We shape the strategy, creative and funnels around how each market earns trust, captures demand and turns interest into action."
					})
				})]
			}), /* @__PURE__ */ jsx(Reveal, {
				delay: 160,
				className: "mt-10 md:mt-12",
				children: /* @__PURE__ */ jsxs("div", {
					className: "relative overflow-hidden rounded-2xl border border-white/10 bg-[#050505] p-4 shadow-[0_0_120px_-70px_#E30613] sm:p-5 lg:p-6",
					children: [
						/* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(227,6,19,0.16),transparent_38%)]" }),
						/* @__PURE__ */ jsx("div", { className: "absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" }),
						/* @__PURE__ */ jsxs("div", {
							className: "relative z-10 grid gap-4 lg:grid-cols-[1fr_0.9fr_1fr]",
							children: [
								/* @__PURE__ */ jsx("div", {
									className: "order-2 grid gap-4 sm:grid-cols-2 lg:order-1 lg:grid-cols-1",
									children: leftIndustries.map(industryCard)
								}),
								/* @__PURE__ */ jsx("div", {
									className: "order-1 rounded-xl border border-white/10 bg-black/75 px-5 py-8 text-center shadow-[0_0_90px_-55px_#E30613] backdrop-blur lg:order-2 lg:grid lg:min-h-full lg:place-items-center lg:px-6",
									children: /* @__PURE__ */ jsxs("div", { children: [
										/* @__PURE__ */ jsx("span", {
											className: "text-xs uppercase tracking-[0.28em] text-[#E30613]",
											children: "Industries We Serve"
										}),
										/* @__PURE__ */ jsxs("h3", {
											className: "font-display mt-5 text-[clamp(1.95rem,9vw,3.8rem)] leading-none text-white",
											children: ["Lead in Your", /* @__PURE__ */ jsx("span", {
												className: "block text-[#E30613]",
												children: "Industry"
											})]
										}),
										/* @__PURE__ */ jsx("p", {
											className: "mx-auto mt-5 max-w-sm text-sm leading-relaxed text-[#B3B3B3]",
											children: "Build the strategy, creative and funnel system your market needs to trust you faster and choose you sooner."
										}),
										/* @__PURE__ */ jsxs("a", {
											href: "#contact",
											className: "mt-8 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition duration-300 hover:bg-[#E30613] hover:text-white",
											children: ["Book a call", /* @__PURE__ */ jsx(ArrowUpRight, {
												className: "h-4 w-4",
												"aria-hidden": true
											})]
										})
									] })
								}),
								/* @__PURE__ */ jsx("div", {
									className: "order-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-1",
									children: rightIndustries.map(industryCard)
								})
							]
						})
					]
				})
			})]
		})]
	});
}
function WhyChooseUs() {
	return /* @__PURE__ */ jsx("section", {
		className: "relative bg-black py-16 md:py-28",
		children: /* @__PURE__ */ jsxs("div", {
			className: "page-shell",
			children: [/* @__PURE__ */ jsxs(Reveal, { children: [
				/* @__PURE__ */ jsx("span", {
					className: "text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]",
					children: "Why Choose Us"
				}),
				/* @__PURE__ */ jsxs("h2", {
					className: "font-display mt-4 max-w-7xl text-[clamp(2.1rem,7.2vw,5rem)] text-white text-balance",
					children: ["Strategic execution that makes growth feel", /* @__PURE__ */ jsx("span", {
						className: "text-[#E30613]",
						children: " less random."
					})]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-6 max-w-2xl text-[#B3B3B3] leading-relaxed",
					children: "MIVAAN gives clients one focused team for the important pieces of digital growth: planning, creative, campaigns, websites, funnels and communication that stays clear from start to finish."
				})
			] }), /* @__PURE__ */ jsx("div", {
				className: "mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:mt-12 md:grid-cols-2 xl:grid-cols-3",
				children: [
					{
						title: "Experienced Team",
						text: "Senior strategy, design and marketing thinking across every important decision.",
						icon: CheckCircle2
					},
					{
						title: "Performance-Driven Approach",
						text: "Campaigns, pages and content are planned around leads, conversions and measurable business movement.",
						icon: Rocket
					},
					{
						title: "Creative & Strategic Execution",
						text: "We combine sharp visuals with positioning, funnels and messaging that support customer action.",
						icon: Palette
					},
					{
						title: "Fast Communication",
						text: "Clear updates, quick responses and a collaborative process that keeps projects moving without confusion.",
						icon: MessageCircle
					},
					{
						title: "End-to-End Marketing Solutions",
						text: "From ads and landing pages to websites, social media and brand assets, the full system works together.",
						icon: Share2
					},
					{
						title: "Customized Growth Strategies",
						text: "Every plan is shaped around your market, budget, offer, audience and stage of business growth.",
						icon: Megaphone
					}
				].map((reason, index) => {
					const Icon = reason.icon;
					return /* @__PURE__ */ jsxs(Reveal, {
						delay: index * 75,
						className: "group relative bg-[#0A0A0A] p-6 transition-colors duration-500 hover:bg-[#111111] md:p-10",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-start justify-between gap-6",
								children: [/* @__PURE__ */ jsx("span", {
									className: "grid h-12 w-12 place-items-center rounded-full bg-[#E30613]/12 text-[#E30613] ring-1 ring-[#E30613]/25 transition duration-500 group-hover:bg-[#E30613] group-hover:text-white",
									children: /* @__PURE__ */ jsx(Icon, {
										className: "h-5 w-5",
										"aria-hidden": true
									})
								}), /* @__PURE__ */ jsxs("span", {
									className: "font-display text-sm text-white/25",
									children: ["0", index + 1]
								})]
							}),
							/* @__PURE__ */ jsx("h3", {
								className: "font-display mt-6 text-2xl text-white md:mt-8",
								children: reason.title
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-4 text-sm leading-relaxed text-[#B3B3B3]",
								children: reason.text
							}),
							/* @__PURE__ */ jsx("span", { className: "absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-[#E30613] transition-transform duration-700 group-hover:scale-x-100" })
						]
					}, reason.title);
				})
			})]
		})
	});
}
var FLOWER_REDUCED_MOTION_PROGRESS = .86;
var FLOWER_SEEK_THRESHOLD = .008;
var FLOWER_DESKTOP_SCROLL_DISTANCE = 2.15;
var FLOWER_MOBILE_SCROLL_DISTANCE = 1.45;
var FLOWER_DESKTOP_SCRUB = .55;
var FLOWER_MOBILE_SCRUB = .35;
function FlowerBloomFeature() {
	const sectionRef = useRef(null);
	const pinRef = useRef(null);
	const videoRef = useRef(null);
	const rVFCRef = useRef(null);
	useEffect(() => {
		const section = sectionRef.current;
		const pin = pinRef.current;
		const video = videoRef.current;
		if (!section || !pin || !video) return;
		const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
		const mobileQuery = window.matchMedia("(max-width: 767px)");
		const videoFrameCallbacks = video;
		let duration = 0;
		let cancelled = false;
		let pendingSeekTime = null;
		let resizeTimer = null;
		let gsapApi = null;
		let ScrollTriggerApi = null;
		let destroyScrollScrub = null;
		let lastMobileState = mobileQuery.matches;
		const playhead = { time: 0 };
		const cancelVideoFrameSync = () => {
			if (rVFCRef.current !== null && videoFrameCallbacks.cancelVideoFrameCallback) {
				videoFrameCallbacks.cancelVideoFrameCallback(rVFCRef.current);
				rVFCRef.current = null;
			}
		};
		const destroyScrollTrigger = () => {
			destroyScrollScrub?.();
			destroyScrollScrub = null;
			cancelVideoFrameSync();
			gsapApi?.set(pin, {
				autoAlpha: 1,
				scale: 1
			});
		};
		const requestScrollTriggerRefresh = () => {
			if (!ScrollTriggerApi) return;
			if (resizeTimer) clearTimeout(resizeTimer);
			resizeTimer = setTimeout(() => {
				ScrollTriggerApi?.refresh();
				resizeTimer = null;
			}, 80);
		};
		const seekTo = (time) => {
			if (!duration || !Number.isFinite(time)) return;
			const clamped = Math.min(Math.max(time, 0), Math.max(duration - .001, 0));
			if (Math.abs(video.currentTime - clamped) <= FLOWER_SEEK_THRESHOLD && !video.seeking) {
				pendingSeekTime = null;
				return;
			}
			pendingSeekTime = clamped;
			if (video.seeking) return;
			const nextTime = pendingSeekTime;
			pendingSeekTime = null;
			if (nextTime === null) return;
			video.currentTime = nextTime;
			if (videoFrameCallbacks.requestVideoFrameCallback) {
				cancelVideoFrameSync();
				rVFCRef.current = videoFrameCallbacks.requestVideoFrameCallback(() => {
					rVFCRef.current = null;
					if (pendingSeekTime !== null) seekTo(pendingSeekTime);
				});
			}
		};
		const showReducedMotionFrame = () => {
			if (!duration) return;
			destroyScrollTrigger();
			playhead.time = duration * FLOWER_REDUCED_MOTION_PROGRESS;
			seekTo(playhead.time);
		};
		const buildScrollScrub = () => {
			destroyScrollTrigger();
			if (!gsapApi || !ScrollTriggerApi || !duration) return;
			if (motionQuery.matches) {
				showReducedMotionFrame();
				return;
			}
			const scrollDistance = () => Math.round(window.innerHeight * (mobileQuery.matches ? FLOWER_MOBILE_SCROLL_DISTANCE : FLOWER_DESKTOP_SCROLL_DISTANCE));
			playhead.time = Math.min(Math.max(video.currentTime || 0, 0), Math.max(duration - FLOWER_SEEK_THRESHOLD, 0));
			const tween = gsapApi.to(playhead, {
				time: Math.max(duration - FLOWER_SEEK_THRESHOLD, 0),
				ease: "none",
				onUpdate: () => seekTo(playhead.time),
				scrollTrigger: {
					trigger: section,
					start: "top top",
					end: () => `+=${scrollDistance()}`,
					pin,
					pinSpacing: true,
					scrub: mobileQuery.matches ? FLOWER_MOBILE_SCRUB : FLOWER_DESKTOP_SCRUB,
					anticipatePin: 1.5,
					invalidateOnRefresh: true,
					onEnter: () => {
						gsapApi?.to(pin, {
							autoAlpha: 1,
							scale: 1,
							duration: .35,
							ease: "power2.out",
							overwrite: "auto"
						});
					},
					onEnterBack: () => {
						gsapApi?.to(pin, {
							autoAlpha: 1,
							scale: 1,
							duration: .35,
							ease: "power2.out",
							overwrite: "auto"
						});
					},
					onLeave: () => {
						gsapApi?.to(pin, {
							autoAlpha: .98,
							scale: .995,
							duration: .22,
							ease: "power2.out",
							overwrite: "auto"
						});
					},
					onLeaveBack: () => {
						gsapApi?.to(pin, {
							autoAlpha: .98,
							scale: .995,
							duration: .22,
							ease: "power2.out",
							overwrite: "auto"
						});
					},
					onUpdate: () => seekTo(playhead.time)
				}
			});
			destroyScrollScrub = () => {
				tween.scrollTrigger?.kill();
				tween.kill();
			};
			requestScrollTriggerRefresh();
		};
		const handleSeeked = () => {
			if (pendingSeekTime !== null) seekTo(pendingSeekTime);
		};
		const handleMetadata = () => {
			duration = video.duration || 0;
			if (!duration) return;
			video.pause();
			video.currentTime = .001;
			if (motionQuery.matches) {
				showReducedMotionFrame();
				return;
			}
			buildScrollScrub();
			requestScrollTriggerRefresh();
		};
		const handleMotionChange = () => {
			if (motionQuery.matches) showReducedMotionFrame();
			else buildScrollScrub();
		};
		const handleResize = () => {
			if (mobileQuery.matches !== lastMobileState) {
				lastMobileState = mobileQuery.matches;
				buildScrollScrub();
				return;
			}
			requestScrollTriggerRefresh();
		};
		video.pause();
		video.preload = "auto";
		Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([gsapModule, scrollTriggerModule]) => {
			if (cancelled) return;
			gsapApi = gsapModule.gsap;
			ScrollTriggerApi = scrollTriggerModule.ScrollTrigger;
			gsapApi.registerPlugin(ScrollTriggerApi);
			buildScrollScrub();
		});
		video.addEventListener("loadedmetadata", handleMetadata);
		video.addEventListener("seeked", handleSeeked);
		window.addEventListener("resize", handleResize);
		motionQuery.addEventListener("change", handleMotionChange);
		if (video.readyState >= 1) handleMetadata();
		return () => {
			cancelled = true;
			video.removeEventListener("loadedmetadata", handleMetadata);
			video.removeEventListener("seeked", handleSeeked);
			window.removeEventListener("resize", handleResize);
			motionQuery.removeEventListener("change", handleMotionChange);
			if (resizeTimer) clearTimeout(resizeTimer);
			destroyScrollTrigger();
		};
	}, []);
	return /* @__PURE__ */ jsx("section", {
		ref: sectionRef,
		className: "relative min-h-screen bg-black",
		children: /* @__PURE__ */ jsxs("div", {
			ref: pinRef,
			className: "h-screen origin-center overflow-hidden bg-black will-change-transform",
			children: [
				/* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(227,6,19,0.22),transparent_42%)]" }),
				/* @__PURE__ */ jsx("div", { className: "absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black to-transparent" }),
				/* @__PURE__ */ jsx("div", { className: "absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black to-transparent" }),
				/* @__PURE__ */ jsx("video", {
					ref: videoRef,
					src: "/flower-bloom.mp4",
					muted: true,
					playsInline: true,
					preload: "auto",
					disablePictureInPicture: true,
					"aria-hidden": "true",
					className: "pointer-events-none absolute inset-0 h-full w-full object-contain opacity-95"
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "page-shell relative z-10 flex min-h-screen flex-col justify-between py-12 md:py-24",
					children: [/* @__PURE__ */ jsxs(Reveal, {
						className: "max-w-xl",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]",
							children: "Growth in motion"
						}), /* @__PURE__ */ jsxs("h2", {
							className: "font-display mt-4 text-[clamp(2.05rem,11vw,5.5rem)] text-white text-balance md:mt-5",
							children: ["Growth blooms with the", /* @__PURE__ */ jsx("span", {
								className: "text-[#E30613]",
								children: " right strategy."
							})]
						})]
					}), /* @__PURE__ */ jsxs(Reveal, {
						delay: 140,
						className: "flex flex-wrap items-end justify-between gap-5 md:gap-8",
						children: [/* @__PURE__ */ jsx("p", {
							className: "max-w-md text-sm leading-relaxed text-[#B3B3B3] md:text-base",
							children: "From first impression to qualified enquiry, MIVAAN builds the systems that help attention open into measurable business growth."
						}), /* @__PURE__ */ jsxs("a", {
							href: "#contact",
							className: "group inline-flex w-full items-center justify-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-medium text-black transition-all duration-300 hover:bg-[#E30613] hover:text-white sm:w-auto",
							children: ["Start growing", /* @__PURE__ */ jsx(ArrowUpRight, {
								className: "h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
								"aria-hidden": true
							})]
						})]
					})]
				})
			]
		})
	});
}
function Contact() {
	const [sent, setSent] = useState(false);
	return /* @__PURE__ */ jsxs("section", {
		id: "contact",
		className: "relative overflow-hidden bg-[#0A0A0A] py-16 md:py-28",
		children: [/* @__PURE__ */ jsx("div", { className: "absolute -top-40 left-1/2 h-[420px] w-[120vw] max-w-[800px] -translate-x-1/2 rounded-full bg-[#E30613]/15 blur-[160px]" }), /* @__PURE__ */ jsx("div", {
			className: "page-shell relative",
			children: /* @__PURE__ */ jsxs("div", {
				className: "grid gap-10 lg:grid-cols-2 lg:gap-20",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs(Reveal, { children: [
					/* @__PURE__ */ jsx("span", {
						className: "text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]",
						children: "◆ Let's build"
					}),
					/* @__PURE__ */ jsxs("h2", {
						className: "font-display mt-4 text-[clamp(2.15rem,13vw,6rem)] text-white text-balance",
						children: [
							"Start a",
							/* @__PURE__ */ jsx("br", {}),
							/* @__PURE__ */ jsx("span", {
								className: "text-[#E30613]",
								children: "project."
							})
						]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-6 text-[#B3B3B3] leading-relaxed max-w-md",
						children: "Tell us about your team, your ambitions and your timeline. We reply within one business day."
					})
				] }), /* @__PURE__ */ jsx(Reveal, {
					delay: 120,
					className: "mt-10 space-y-5 md:mt-12",
					children: [
						["Email", "mivaanmarketing@gmail.com"],
						["Mobile", "7041438646 / 9067853260"],
						["Studio", "207-208, Nishal Arcade, Nishal Circle, Pal, Adajan, Surat - 394510"],
						["Hours", "Mon - Fri · 9am to 6pm IST"]
					].map(([k, v]) => /* @__PURE__ */ jsxs("div", {
						className: "flex flex-col gap-2 border-t border-white/10 pt-5 sm:flex-row sm:items-start sm:gap-6",
						children: [/* @__PURE__ */ jsx("span", {
							className: "w-20 shrink-0 text-xs uppercase tracking-[0.25em] text-[#B3B3B3]",
							children: k
						}), /* @__PURE__ */ jsx("span", {
							className: "break-words text-white",
							children: v
						})]
					}, k))
				})] }), /* @__PURE__ */ jsx(Reveal, {
					delay: 200,
					children: /* @__PURE__ */ jsxs("form", {
						onSubmit: (e) => {
							e.preventDefault();
							setSent(true);
						},
						className: "space-y-6 rounded-2xl border border-white/10 bg-black/60 p-5 backdrop-blur sm:p-8 md:p-10",
						children: [
							[
								[
									"Name",
									"name",
									"text",
									"Your full name"
								],
								[
									"Email",
									"email",
									"email",
									"you@company.com"
								],
								[
									"Company",
									"company",
									"text",
									"Optional"
								]
							].map(([l, n, t, p]) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								className: "text-xs uppercase tracking-[0.22em] text-[#B3B3B3] sm:tracking-[0.25em]",
								children: l
							}), /* @__PURE__ */ jsx("input", {
								type: t,
								name: n,
								placeholder: p,
								required: n !== "company",
								className: "mt-2 w-full bg-transparent border-b border-white/15 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#E30613] transition-colors"
							})] }, n)),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								className: "text-xs uppercase tracking-[0.22em] text-[#B3B3B3] sm:tracking-[0.25em]",
								children: "Budget"
							}), /* @__PURE__ */ jsx("div", {
								className: "mt-3 flex flex-wrap gap-2",
								children: [
									"< 10k",
									"10–30k",
									"30–80k",
									"80k+"
								].map((b) => /* @__PURE__ */ jsxs("label", {
									className: "cursor-pointer",
									children: [/* @__PURE__ */ jsx("input", {
										type: "radio",
										name: "budget",
										className: "peer sr-only"
									}), /* @__PURE__ */ jsx("span", {
										className: "inline-block rounded-full border border-white/20 px-3 py-1.5 text-sm text-[#B3B3B3] transition peer-checked:border-[#E30613] peer-checked:bg-[#E30613] peer-checked:text-white sm:px-4",
										children: b
									})]
								}, b))
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								className: "text-xs uppercase tracking-[0.22em] text-[#B3B3B3] sm:tracking-[0.25em]",
								children: "Project"
							}), /* @__PURE__ */ jsx("textarea", {
								name: "project",
								rows: 4,
								placeholder: "A few lines about what you want to build…",
								className: "mt-2 w-full bg-transparent border-b border-white/15 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#E30613] transition-colors resize-none"
							})] }),
							/* @__PURE__ */ jsxs("button", {
								type: "submit",
								className: "group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#E30613] px-7 py-4 text-sm font-medium text-white shadow-[0_0_60px_-15px_#E30613] hover:shadow-[0_0_80px_-5px_#E30613] transition-all",
								children: [sent ? "Message sent ✓" : "Send Inquiry", !sent && /* @__PURE__ */ jsx("span", {
									className: "inline-block transition-transform duration-500 group-hover:translate-x-1",
									children: "→"
								})]
							})
						]
					})
				})]
			})
		})]
	});
}
function Footer() {
	const studioLinks = [
		"Services",
		"Work",
		"Process",
		"About"
	];
	const contactItems = [
		{
			label: "Email",
			value: "mivaanmarketing@gmail.com",
			href: "mailto:mivaanmarketing@gmail.com",
			icon: Mail
		},
		{
			label: "Mobile",
			value: "7041438646 / 9067853260",
			href: "tel:+917041438646",
			icon: Phone
		},
		{
			label: "Address",
			value: "207-208, Nishal Arcade, Nishal Circle, Pal, Adajan, Surat - 394510",
			href: "https://www.google.com/maps/search/?api=1&query=207-208%2C%20Nishal%20Arcade%2C%20Nishal%20Circle%2C%20Pal%2C%20Adajan%2C%20Surat%20-%20394510",
			icon: MapPin
		}
	];
	const socialItems = [{
		label: "Facebook",
		href: "https://www.facebook.com/profile.php?id=61590979620794",
		icon: Facebook
	}, {
		label: "Instagram",
		href: "https://www.instagram.com/mivaandigitalsolution?igsh=aXF1dTNkNnJ4ZXJi",
		icon: Instagram
	}];
	return /* @__PURE__ */ jsx("footer", {
		className: "relative border-t border-white/10 bg-black pb-8 pt-16 md:pt-20",
		children: /* @__PURE__ */ jsxs("div", {
			className: "page-shell",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-12",
					children: [
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Logo, { imageClassName: "h-12 sm:h-14" }), /* @__PURE__ */ jsx("p", {
							className: "mt-5 max-w-xs text-sm leading-relaxed text-[#B3B3B3] sm:mt-6",
							children: "MIVAAN Digital Solutions. A premium studio crafting brands, interfaces and growth systems from Surat."
						})] }),
						/* @__PURE__ */ jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx("div", {
								className: "text-xs uppercase tracking-[0.25em] text-[#E30613]",
								children: "Studio"
							}), /* @__PURE__ */ jsx("ul", {
								className: "mt-5 space-y-3 sm:mt-6",
								children: studioLinks.map((item) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
									href: "#",
									className: "text-sm text-white/80 transition-colors hover:text-white",
									children: item
								}) }, item))
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx("div", {
								className: "text-xs uppercase tracking-[0.25em] text-[#E30613]",
								children: "Contact"
							}), /* @__PURE__ */ jsx("ul", {
								className: "mt-5 space-y-4 sm:mt-6",
								children: contactItems.map(({ label, value, href, icon: Icon }) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", {
									href,
									className: "group flex min-w-0 items-start gap-3 text-sm text-white/80 transition-colors hover:text-white",
									target: label === "Address" ? "_blank" : void 0,
									rel: label === "Address" ? "noreferrer" : void 0,
									children: [/* @__PURE__ */ jsx("span", {
										className: "grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-[#E30613] transition-colors group-hover:border-[#E30613]/60 group-hover:bg-[#E30613] group-hover:text-white",
										children: /* @__PURE__ */ jsx(Icon, {
											className: "h-4 w-4",
											"aria-hidden": true
										})
									}), /* @__PURE__ */ jsx("span", {
										className: "min-w-0 break-words pt-1.5",
										children: value
									})]
								}) }, label))
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx("div", {
								className: "text-xs uppercase tracking-[0.25em] text-[#E30613]",
								children: "Social"
							}), /* @__PURE__ */ jsx("div", {
								className: "mt-5 flex flex-wrap gap-3 sm:mt-6",
								children: socialItems.map(({ label, href, icon: Icon }) => /* @__PURE__ */ jsx("a", {
									href,
									"aria-label": label,
									title: label,
									target: "_blank",
									rel: "noreferrer",
									className: "grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/80 transition-colors hover:border-[#E30613]/60 hover:bg-[#E30613] hover:text-white",
									children: /* @__PURE__ */ jsx(Icon, {
										className: "h-5 w-5",
										"aria-hidden": true
									})
								}, label))
							})]
						})
					]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mt-10 overflow-hidden md:mt-14",
					children: /* @__PURE__ */ jsx("img", {
						src: LOGO_ASSETS.wordmarkLight,
						alt: "MIVAAN",
						loading: "lazy",
						decoding: "async",
						className: "w-full max-w-none select-none opacity-[0.08]"
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#B3B3B3] sm:flex-row sm:flex-wrap sm:items-center md:mt-10",
					children: [/* @__PURE__ */ jsxs("span", { children: [
						"© ",
						(/* @__PURE__ */ new Date()).getFullYear(),
						" MIVAAN Digital Solutions. All rights reserved."
					] }), /* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center gap-x-6 gap-y-3",
						children: [
							/* @__PURE__ */ jsx("a", {
								href: "#",
								className: "hover:text-white transition-colors",
								children: "Privacy"
							}),
							/* @__PURE__ */ jsx("a", {
								href: "#",
								className: "hover:text-white transition-colors",
								children: "Terms"
							}),
							/* @__PURE__ */ jsxs("span", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ jsx("span", { className: "h-1.5 w-1.5 rounded-full bg-[#E30613] animate-pulse-red" }), "Available for projects"]
							})
						]
					})]
				})
			]
		})
	});
}
function Index() {
	return /* @__PURE__ */ jsxs("main", {
		className: "bg-black text-white antialiased",
		children: [
			/* @__PURE__ */ jsx(Nav, {}),
			/* @__PURE__ */ jsx(Hero, {}),
			/* @__PURE__ */ jsx(Marquee, {}),
			/* @__PURE__ */ jsx(Services, {}),
			/* @__PURE__ */ jsx(Work, {}),
			/* @__PURE__ */ jsx(Process, {}),
			/* @__PURE__ */ jsx(Why, {}),
			/* @__PURE__ */ jsx(Industries, {}),
			/* @__PURE__ */ jsx(WhyChooseUs, {}),
			/* @__PURE__ */ jsx(FlowerBloomFeature, {}),
			/* @__PURE__ */ jsx(Contact, {}),
			/* @__PURE__ */ jsx(Footer, {})
		]
	});
}
//#endregion
export { Index as component };

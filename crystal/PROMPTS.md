# CRYSTAL — 16 Real WebGL Liquid Glass Components (AI Prompts)

Live interactive gallery & source: https://abin41.github.io/Button-and-animations/crystal/

## Master Optical System Prompt (Blown-Crystal Zero-Frost Recipe)

```text
Build a real WebGL Snell-refracted Liquid Glass UI component (zero CSS backdrop-filter blur) using the <liquid-glass> custom element (lib/liquid-glass.js).

Blown-Crystal Optical Rules (MUST follow for crystal clarity, zero milky fog):
1. Backdrop stage: <liquid-glass backdrop="./backdrops/velvet.webp" dim="0.28" sheen="0.82"> on matte studio dark ground (#08090C).
2. Base CSS tokens on every [glass] element:
   background: transparent; border: none; outline: none;
   --glass-frost: 0;                /* NEVER add blur — keeps interior crystal clear */
   --glass-tint: rgba(0, 0, 0, 0);  /* Avoid white tints; linear-space mixing creates grey haze */
   --glass-dome: 0.22;              /* Flat clear center + curved refracting rim (use 1.55 only for convex magnifiers) */
   --glass-depth: 1.08;
   --glass-ior: 1.48;
   --glass-chroma: 0.015;
   --glass-pull: 0;                 /* Rigid razor-sharp silhouette */
   --glass-shadow: 0.95;
3. Hidden glass elements MUST collapse to transform: scale(0) (not just opacity: 0) so the WebGL shader never draws ghost outlines.
4. Keep motion springy at 60 FPS (cubic-bezier(.24, 1.32, .4, 1) or requestAnimationFrame critically-damped springs) and keep every interaction playable via click or pointer drag.
```

## 01. Optical Loupe (`components/loupe.html`)

Build a draggable WebGL Liquid Glass 'Optical Loupe' component using <liquid-glass> with zero CSS blur (--glass-frost: 0, --glass-tint: rgba(0,0,0,0), sheen='0.82'). Render a 152px circular convex magnifying lens (--glass-dome: 1.55, --glass-depth: 1.35, --glass-ior: 1.54, --glass-chroma: 0.020) with a subtle crosshair reticle floating over crisp centered typography ('SNELL · IOR 1.54' / 'Pure Refraction'). Drive drag movement with a spring-damped 60 FPS requestAnimationFrame loop (stiffness 0.16, damping 0.76) and update live X/Y coordinate readouts below.

## 02. Live Switch (`components/liveswitch.html`)

Build a blown-crystal WebGL Liquid Glass 'Live Switch' card using <liquid-glass> (--glass-frost: 0, --glass-tint: rgba(0,0,0,0), --glass-dome: 0.20, sheen='0.82'). Render a 344x92 rounded glass card containing a live emerald status dot, 'Live Updates' title, dynamic subtitle ('Lock screen pass · Active' / 'Paused'), and an oversized 78x46 pill track whose white 36px thumb springs 32px across via cubic-bezier(.26, 1.38, .42, 1) while transitioning the track fill to translucent emerald.

## 03. AirDrop Beam (`components/airdrop.html`)

Build a WebGL Liquid Glass 'AirDrop Beam' button using <liquid-glass> with blown-crystal optics (--glass-frost: 0, sheen='0.82'). Clicking the 204x64 'AirDrop' glass pill launches a hidden 64px spherical glass device orb (collapsed at scale(0) when idle so zero ghost border appears) 108px upward on an elastic overshoot spring while updating text to 'Beaming…', firing two staggered expanding radial pulse rings, then landing back inside the pill and morphing it to emerald 'Delivered' with a crisp checkmark.

## 04. Vault Tumbler (`components/vault.html`)

Build a 3-piece WebGL Liquid Glass 'Vault Tumbler' unlock button using <liquid-glass> (--glass-frost: 0, sheen='0.82'). Clicking 'Unlock Vault' compresses the 224x64 pill into an 86x86 circular dial while ejecting two amber-tinted crystal side wings outward +/-100px (hidden at scale(0) when idle). Inside the dial, step an SVG tumbler rotor through 120deg -> 240deg -> 360deg detents lighting 3 circular lock pins amber then emerald, before pulling both wings back inside an emerald-tinted 'Unlocked' crystal capsule.

## 05. Magnetic Dock Nav (`components/navbar.html`)

Build a 'Magnetic Dock Nav' bar using nested <liquid-glass> surfaces (--glass-frost: 0, sheen='0.82'). Wrap 4 tab buttons ('Home', 'Work', 'Labs', 'Info') inside a 356x66 rounded glass rail (.nv-bar[glass]) with an inner 86x54 sliding crystal lens (.nv-ind[glass], --glass-dome: 0.30, --glass-depth: 1.16). Clicking any tab glides the nested glass indicator horizontally via cubic-bezier(.28, 1.32, .42, 1) so the moving lens visibly refracts across the parent dock.

## 06. Liquid Select (`components/dropdown.html`)

Build a WebGL Liquid Glass 'Liquid Select' dropdown using <liquid-glass> (--glass-frost: 0, sheen='0.82'). Render a 256x62 glass trigger pill displaying 'Model' on the left and the active choice ('Pro' + chevron) on the right. Clicking lifts the trigger pill -78px upward while blooming a 256px crystal menu sheet below from scale(0) to scale(1) (keeping scale(0) when closed so the WebGL shader leaves zero ghost border) with selectable 'Flash', 'Pro', and 'Ultra' rows.

## 07. Liquid Compass (`components/compass.html`)

Build a draggable WebGL Liquid Glass 'Liquid Compass' rotary dial using <liquid-glass> (--glass-frost: 0, sheen='0.82'). Render a 152px circular blown-crystal dial containing a dashed compass tick ring and coral/white SVG needle, orbited by a separate 34px coral-tinted glass bead (--glass-dome: 0.45, --glass-tint: rgba(251,113,133,0.28)). Pointer drag computes continuous wrap-safe target angles and springs both the needle and orbiting glass bead at 60 FPS while updating the live cardinal heading ('NE · 045°') above.

## 08. Range Scrubber (`components/slider.html`)

Build a tactile WebGL Liquid Glass 'Range Scrubber' slider using <liquid-glass> (--glass-frost: 0, sheen='0.82'). Combine a 300x26 crystal track with a luminous sky-to-indigo fill bar, a 48px high-dome magnifying glass thumb (--glass-dome: 0.40, --glass-depth: 1.24), and a floating 74x40 crystal percentage tooltip pill that pops cleanly from scale(0) to scale(1) above the thumb during pointer drag.

## 09. Cloud Drop (`components/upload.html`)

Build a WebGL Liquid Glass 'Cloud Drop' upload button using <liquid-glass> (--glass-frost: 0, sheen='0.82'). Clicking the 218x66 'Upload' crystal pill spawns a floating 54x64 glass file tile 102px above it, drops the tile downward into the capsule as it expands vertically to 236x84, raises a luminous cyan liquid fill wave from 0% to 100% inside overflow:hidden, and resolves cleanly into a sky-tinted '✓ Synced · 4.2 MB' crystal pill.

## 10. Rolling Stepper (`components/stepper.html`)

Build a WebGL Liquid Glass 'Rolling Stepper' counter using nested <liquid-glass> surfaces (--glass-frost: 0, sheen='0.82'). House two 50px circular glass endcap buttons (--glass-dome: 0.30, tactile scale(0.92) press) inside a 248x70 crystal capsule flanking a clipped monospace counter that rolls vertically with spring overshoot in the direction of increment/decrement.

## 11. Glass Spotlight (`components/spotlight.html`)

Build a live Cmd+K WebGL Liquid Glass 'Glass Spotlight' command bar using <liquid-glass> (--glass-frost: 0, sheen='0.82'). Render a 344x60 crystal search pill with a real native <input> and ⌘K button; focusing the input or clicking ⌘K glides the bar -76px upward while blooming a 344px glass command palette from scale(0) to scale(1) containing keyboard-shortcut action rows that confirm into the input field on selection.

## 12. Card Stack (`components/stack.html`)

Build a WebGL Liquid Glass 'Card Stack' notification fan using <liquid-glass> (--glass-frost: 0, sheen='0.82'). Stack 3 independent 316x68 crystal cards vertically (scales 1.0, 0.93, 0.86 at Y offsets 0, 14px, 26px). Because blown glass is optically clear, fade inner children of cards 2 and 3 to opacity: 0 while collapsed so zero text bleeds through the top card; clicking fans all 3 cards apart to Y = -82px, 0, +82px on an elastic spring while fading copy in.

## 13. Radial Orbit (`components/radial.html`)

Build a WebGL Liquid Glass 'Radial Orbit' action menu using <liquid-glass> (--glass-frost: 0, sheen='0.82'). Place a 68px circular '+' hub (--glass-dome: 0.34) at center. Clicking rotates the '+' icon 45deg and bursts 4 staggered 56px spherical glass satellite buttons (Camera, Voice, Pin, Spark; collapsed at scale(0) when closed) 92px outward along N/E/S/W axes on a 45ms staggered overshoot spring, tinting the chosen orb cyan before closing.

## 14. Elastic Rewind (`components/undo.html`)

Build a WebGL Liquid Glass 'Elastic Rewind' undo snackbar using <liquid-glass> (--glass-frost: 0, sheen='0.82'). Show a 298x64 crystal bar with a countdown SVG ring, 'Item deleted', and an 'Undo' button. Clicking launches a 40px violet-tinted glass droplet along a 760ms parabolic arc from the right edge over the pill back into the left countdown ring while refilling stroke-dashoffset to 0, then shrinks the bar into a violet-tinted '↺ Restored' capsule.

## 15. Orb Input Submit (`components/input.html`)

Build a WebGL Liquid Glass 'Orb Input Submit' email capture field using <liquid-glass> (--glass-frost: 0, sheen='0.82'). Pair a 272x62 crystal input pill containing a real text input with a detached 62px circular arrow submit orb (--glass-dome: 0.32). Submitting pulls the orb -90px inward to scale(0) while compressing the input pill to 218px emerald-tinted '✓ Subscribed'.

## 16. Deploy Confirm (`components/toast.html`)

Build a 2-step WebGL Liquid Glass 'Deploy Confirm' button using <liquid-glass> (--glass-frost: 0, sheen='0.82'). Clicking 'Deploy v2.4' collapses the 212x64 pill to scale(0) and pops two 142x62 side-by-side crystal pills ('Cancel' neutral + 'Confirm' emerald-tinted) on an elastic spring; confirming collapses both and reveals a glowing emerald-dot 'Live · 28ms' status capsule.

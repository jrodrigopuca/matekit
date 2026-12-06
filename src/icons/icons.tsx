// Generado por scripts/build-icons.ts. No editar a mano.
// Fuente: google/material-design-icons@10ecc1479061, symbols/web/<nombre>/materialsymbolsoutlined/<nombre>[_gradN25][_fill1]_24px.svg (grado 0 y -25, sin relleno y relleno). Licencia Apache-2.0.
// Componentes universales (ADR-0003): sin 'use client'.
//
// Cada icono trae dos trazos: grado 0 y grado -25. icon.css muestra uno u otro con
// light-dark(), según el tema del elemento (color-scheme): la guía de Material pide grado -25
// para iconos claros sobre fondo oscuro, que si no se ven más gruesos (ADR-0006).

import type { ComponentType } from 'react'
import { Icon, type IconProps } from '../atoms/Icon/Icon.tsx'

const VIEWBOX = '0 -960 960 960'

export interface FillableIconProps extends IconProps {
  /**
   * Filled version of the icon, for the active or selected state (the current destination of a
   * navigation bar, a selected toggle). Icons with no surface to fill (`fillable: false` in
   * `ICONS`) do not change.
   */
  filled?: boolean | undefined
}

/** Material Symbols "add". It has no distinct filled version: `filled` does not change it. */
export function AddIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z'} />
        <path className="mk-icon-grade-n25" d={'M445-445.5H210v-70h235v-235h70v235h235v70H515v235h-70v-235Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "close". It has no distinct filled version: `filled` does not change it. */
export function CloseIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z'} />
        <path className="mk-icon-grade-n25" d={'m259-206-52-53 220-221-220-221 52-53 221 221 221-221 52 53-220 221 220 221-52 53-221-221-221 221Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "check". It has no distinct filled version: `filled` does not change it. */
export function CheckIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z'} />
        <path className="mk-icon-grade-n25" d={'M383-246 162-467l53.5-53.5L383-353l361.5-361.5L798-661 383-246Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "remove". It has no distinct filled version: `filled` does not change it. */
export function RemoveIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M200-440v-80h560v80H200Z'} />
        <path className="mk-icon-grade-n25" d={'M210-445.5v-70h540v70H210Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "delete". With `filled`, the filled version (active or selected state). */
export function DeleteIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm80-160h80v-360h-80v360Zm160 0h80v-360h-80v360Z' : 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M283-130q-30.94 0-52.97-22.03Q208-174.06 208-205v-512h-39v-75h193v-38h237v38h193v75h-39v512q0 30.94-22.03 52.97Q708.94-130 678-130H283Zm82-153.5h75v-355h-75v355Zm156 0h75v-355h-75v355Z' : 'M283-130q-30.94 0-52.97-22.03Q208-174.06 208-205v-512h-39v-75h193v-38h237v38h193v75h-39v512q0 30.94-22.03 52.97Q708.94-130 678-130H283Zm395-587H283v512h395v-512ZM365-283.5h75v-355h-75v355Zm156 0h75v-355h-75v355ZM283-717v512-512Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "edit". With `filled`, the filled version (active or selected state). */
export function EditIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M120-120v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm584-528 56-56-56-56-56 56 56 56Z' : 'M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M130-130v-159l520-519.5q11-10.5 24.25-16t28.25-5.5q15 0 29 5.75t25 16.75l52 52.5q11 10.5 16.25 24.25T830-702.5q0 15-5.25 28.5t-16.25 24.5L289-130H130Zm572.5-520 52.5-52.5-52.5-52.5-52.5 52.5 52.5 52.5Z' : 'M205-205h53l392-391.5-53.5-53.5L205-257.5v52.5Zm-75 75v-159l520-519.5q10.98-10.28 24.24-15.89Q687.5-830 702.47-830t29 5.75q14.03 5.75 25.03 16.75l52 52.5q11 10.5 16.25 24.25t5.25 28.02q0 15.23-5.14 28.67-5.14 13.44-16.36 24.56L289-130H130Zm625-572.5L702.5-755l52.5 52.5ZM623-623l-26.5-27 53.5 53.5-27-26.5Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "search". It has no distinct filled version: `filled` does not change it. */
export function SearchIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z'} />
        <path className="mk-icon-grade-n25" d={'m779-128.5-247.98-248q-29.52 24-68.02 37.25T381.66-326q-106.13 0-179.65-73.45-73.51-73.46-73.51-179.5 0-106.05 73.45-179.55 73.46-73.5 179.5-73.5Q487.5-832 561-758.49q73.5 73.52 73.5 179.65 0 42.84-13.5 81.59T584-429l248 247.5-53 53ZM381.5-401q74.5 0 126.25-51.75T559.5-579q0-74.5-51.75-126.25T381.5-757q-74.5 0-126.25 51.75T203.5-579q0 74.5 51.75 126.25T381.5-401Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "settings". With `filled`, the filled version (active or selected state). */
export function SettingsIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'm370-80-16-128q-13-5-24.5-12T307-235l-119 50L78-375l103-78q-1-7-1-13.5v-27q0-6.5 1-13.5L78-585l110-190 119 50q11-8 23-15t24-12l16-128h220l16 128q13 5 24.5 12t22.5 15l119-50 110 190-103 78q1 7 1 13.5v27q0 6.5-2 13.5l103 78-110 190-118-50q-11 8-23 15t-24 12L590-80H370Zm112-260q58 0 99-41t41-99q0-58-41-99t-99-41q-59 0-99.5 41T342-480q0 58 40.5 99t99.5 41Z' : 'm370-80-16-128q-13-5-24.5-12T307-235l-119 50L78-375l103-78q-1-7-1-13.5v-27q0-6.5 1-13.5L78-585l110-190 119 50q11-8 23-15t24-12l16-128h220l16 128q13 5 24.5 12t22.5 15l119-50 110 190-103 78q1 7 1 13.5v27q0 6.5-2 13.5l103 78-110 190-118-50q-11 8-23 15t-24 12L590-80H370Zm70-80h79l14-106q31-8 57.5-23.5T639-327l99 41 39-68-86-65q5-14 7-29.5t2-31.5q0-16-2-31.5t-7-29.5l86-65-39-68-99 42q-22-23-48.5-38.5T533-694l-13-106h-79l-14 106q-31 8-57.5 23.5T321-633l-99-41-39 68 86 64q-5 15-7 30t-2 32q0 16 2 31t7 30l-86 65 39 68 99-42q22 23 48.5 38.5T427-266l13 106Zm42-180q58 0 99-41t41-99q0-58-41-99t-99-41q-59 0-99.5 41T342-480q0 58 40.5 99t99.5 41Zm-2-140Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'm375.5-90-16-125q-13.5-5-26.5-12.25t-24-15.25l-115.5 48-105-182 101-76.5q-1-6.5-1-12.5V-480q0-6 .25-13t1.25-16L88.5-584.5l105-181 117 49q10-8 22.25-15t26.75-13l16-126.5h209l16 125q14 5.5 25.75 12.75T649-716.5l117.5-49 105 181-104 77.5q1 7 1 12.75v29q0 6.25-1.5 12.75l103 76-105 182-116-49q-9.5 7.5-20.75 14T600.5-215l-16 125h-209Zm104-255q56 0 95.5-39.5t39.5-95.5q0-56-39.5-95.5T479.5-615q-56.5 0-95.75 39.5T344.5-480q0 56 39.25 95.5T479.5-345Z' : 'm375.5-90-16-125q-13.5-5-26.5-12.25t-24-15.25l-115.5 48-105-182 101-76.5q-1-6.48-1-12.49V-480q0-6 .25-13t1.25-16L88.5-584.5l105-181 117 49q10-8 22.25-15t26.75-13l16-126.5h209l16 125q14 5.5 25.75 12.75T649-716.5l117.5-49 105 181-104 77.54q1 6.96 1 12.71v28.92q0 6.18-1.5 12.83l103 76-105 182-116-49q-9.5 7.5-20.75 14T600.5-215l-16 125h-209Zm64.79-75H518l14.5-106.5q30-8 55-22.75T634-331l99.5 42 38.5-67-87-65q4.5-14 6.5-28.84t2-30.16q0-15.5-1.75-29.75T685-539l87-66-37.5-67-101 43q-19.5-21-46-36.5t-55-23L519.57-796H441l-13.5 107q-32 8.5-56 22.25T324-630l-98.5-42-38.5 67 85.5 63.5q-5 16-7 30.5t-2 30.47q0 15.03 1.75 29.53 1.75 14.5 6.75 31l-85 64 38.58 67 97.92-42q23.5 23.5 48.75 38t55.25 22l12.79 106Zm39.44-180q55.77 0 95.27-39.55 39.5-39.55 39.5-95.5t-39.54-95.45Q535.43-615 479.5-615q-56.5 0-95.75 39.55t-39.25 95.5q0 55.95 39.25 95.45t95.98 39.5Zm-.23-135.5Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "more_vert". It has no distinct filled version: `filled` does not change it. */
export function MoreVertIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z'} />
        <path className="mk-icon-grade-n25" d={'M480-150q-32.5 0-55.25-22.75T402-228q0-32.5 22.75-55.25T480-306q32.5 0 55.25 22.75T558-228q0 32.5-22.75 55.25T480-150Zm0-252q-32.5 0-55.25-22.75T402-480q0-32.5 22.75-55.25T480-558q32.5 0 55.25 22.75T558-480q0 32.5-22.75 55.25T480-402Zm0-252q-32.5 0-55.25-22.75T402-732q0-32.5 22.75-55.25T480-810q32.5 0 55.25 22.75T558-732q0 32.5-22.75 55.25T480-654Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "menu". It has no distinct filled version: `filled` does not change it. */
export function MenuIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z'} />
        <path className="mk-icon-grade-n25" d={'M130-248v-75h700v75H130Zm0-195v-75h700v75H130Zm0-195v-75h700v75H130Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "menu_open". It has no distinct filled version: `filled` does not change it. */
export function MenuOpenIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M120-240v-80h520v80H120Zm664-40L584-480l200-200 56 56-144 144 144 144-56 56ZM120-440v-80h400v80H120Zm0-200v-80h520v80H120Z'} />
        <path className="mk-icon-grade-n25" d={'M130-250v-75h505.5v75H130Zm648-39L584-480l194-191 52 52-141 139 141 138.5-52 52.5ZM130-443v-75h388v75H130Zm0-192v-75h505.5v75H130Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "share". With `filled`, the filled version (active or selected state). */
export function ShareIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M720-80q-50 0-85-35t-35-85q0-7 1-14.5t3-13.5L322-392q-17 15-38 23.5t-44 8.5q-50 0-85-35t-35-85q0-50 35-85t85-35q23 0 44 8.5t38 23.5l282-164q-2-6-3-13.5t-1-14.5q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35q-23 0-44-8.5T638-672L356-508q2 6 3 13.5t1 14.5q0 7-1 14.5t-3 13.5l282 164q17-15 38-23.5t44-8.5q50 0 85 35t35 85q0 50-35 85t-85 35Z' : 'M720-80q-50 0-85-35t-35-85q0-7 1-14.5t3-13.5L322-392q-17 15-38 23.5t-44 8.5q-50 0-85-35t-35-85q0-50 35-85t85-35q23 0 44 8.5t38 23.5l282-164q-2-6-3-13.5t-1-14.5q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35q-23 0-44-8.5T638-672L356-508q2 6 3 13.5t1 14.5q0 7-1 14.5t-3 13.5l282 164q17-15 38-23.5t44-8.5q50 0 85 35t35 85q0 50-35 85t-85 35Zm0-640q17 0 28.5-11.5T760-760q0-17-11.5-28.5T720-800q-17 0-28.5 11.5T680-760q0 17 11.5 28.5T720-720ZM240-440q17 0 28.5-11.5T280-480q0-17-11.5-28.5T240-520q-17 0-28.5 11.5T200-480q0 17 11.5 28.5T240-440Zm480 280q17 0 28.5-11.5T760-200q0-17-11.5-28.5T720-240q-17 0-28.5 11.5T680-200q0 17 11.5 28.5T720-160Zm0-600ZM240-480Zm480 280Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M716.88-89q-48.38 0-82.13-33.83Q601-156.67 601-205q0-6.96 1-14.42 1-7.47 3-13.43L324-396q-16.5 15.5-36.95 23.75Q266.6-364 244.2-364q-48.7 0-82.45-33.98T128-480.5q0-48.13 33.83-81.81Q195.67-596 244-596q22.65 0 43.32 8Q308-580 324-565l281-163.15q-2-5.96-3-13.43-1-7.46-1-14.42 0-48.33 33.87-82.17Q668.74-872 717.12-872t82.13 33.69Q833-804.63 833-756.5q0 48.54-33.83 82.52Q765.33-640 717-640q-22.47 0-42.98-8.25Q653.5-656.5 637-672L356-509q2 6.29 3 14.14 1 7.86 1 14.82 0 6.97-1 14.43t-3 13.43L637-289q16.5-15.5 36.95-23.75Q694.4-321 716.8-321q48.7 0 82.45 33.98T833-204.5q0 48.12-33.87 81.81Q765.26-89 716.88-89Z' : 'M716.88-89q-48.38 0-82.13-33.83Q601-156.67 601-205q0-6.96 1-14.42 1-7.47 3-13.43L324-396q-16.5 15.5-36.95 23.75Q266.6-364 244.2-364q-48.7 0-82.45-33.98T128-480.5q0-48.13 33.83-81.81Q195.67-596 244-596q22.65 0 43.32 8Q308-580 324-565l281-163.15q-2-5.96-3-13.43-1-7.46-1-14.42 0-48.33 33.87-82.17Q668.74-872 717.12-872t82.13 33.69Q833-804.63 833-756.5q0 48.54-33.83 82.52Q765.33-640 717-640q-22.47 0-42.98-8.25Q653.5-656.5 637-672L356-509q2 6.29 3 14.14 1 7.86 1 14.82 0 6.97-1 14.43t-3 13.43L637-289q16.5-15.5 36.95-23.75Q694.4-321 716.8-321q48.7 0 82.45 33.98T833-204.5q0 48.12-33.87 81.81Q765.26-89 716.88-89Zm.12-626q17 0 29-12t12-29q0-17-12-29t-29-12q-17 0-29 12t-12 29q0 17 12 29t29 12ZM244-439q17 0 29-12t12-29q0-17-12-29t-29-12q-17 0-29 12t-12 29q0 17 12 29t29 12Zm473 275q17 0 29-12t12-29q0-17-12-29t-29-12q-17 0-29 12t-12 29q0 17 12 29t29 12Zm0-592ZM244-480Zm473 275Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "download". It has no distinct filled version: `filled` does not change it. */
export function DownloadIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M480-320 280-520l56-58 104 104v-326h80v326l104-104 56 58-200 200ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z'} />
        <path className="mk-icon-grade-n25" d={'M480-325 288.5-516.5l52-53 102 102V-790h75v322.5l102-102 52 53L480-325ZM245-170q-30.94 0-52.97-22.03Q170-214.06 170-245v-117.5h75V-245h470v-117.5h75V-245q0 30.94-22.03 52.97Q745.94-170 715-170H245Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "refresh". It has no distinct filled version: `filled` does not change it. */
export function RefreshIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z'} />
        <path className="mk-icon-grade-n25" d={'M480.5-169q-130.65 0-221.33-90.38Q168.5-349.77 168.5-480q0-130.23 90.67-220.62Q349.85-791 480.5-791q68.5 0 130.5 28.25T716.5-681v-110h75v269h-269v-75h163q-31.53-55.53-86.22-87.27Q544.59-716 480.54-716q-98.54 0-167.79 68.87-69.25 68.87-69.25 167.25t69.13 167.13Q381.75-244 480.5-244q75.66 0 136.58-43Q678-330 702.5-401h79q-27 103-110.75 167.5T480.5-169Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "keyboard". With `filled`, the filled version (active or selected state). */
export function KeyboardIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M160-200q-33 0-56.5-23.5T80-280v-400q0-33 23.5-56.5T160-760h640q33 0 56.5 23.5T880-680v400q0 33-23.5 56.5T800-200H160Zm160-120h320v-80H320v80ZM200-440h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80ZM200-560h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Z' : 'M160-200q-33 0-56.5-23.5T80-280v-400q0-33 23.5-56.5T160-760h640q33 0 56.5 23.5T880-680v400q0 33-23.5 56.5T800-200H160Zm0-80h640v-400H160v400Zm160-40h320v-80H320v80ZM200-440h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80ZM200-560h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80ZM160-280v-400 400Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M158-205q-30.94 0-52.97-22.03Q83-249.06 83-280v-405q0-30.94 22.03-52.97Q127.06-760 158-760h645q30.94 0 52.97 22.03Q878-715.94 878-685v405q0 30.94-22.03 52.97Q833.94-205 803-205H158Zm163-120h318v-75H321v75ZM203-445h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75ZM203-565h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75Z' : 'M158-205q-30.94 0-52.97-22.03Q83-249.06 83-280v-405q0-30.94 22.03-52.97Q127.06-760 158-760h645q30.94 0 52.97 22.03Q878-715.94 878-685v405q0 30.94-22.03 52.97Q833.94-205 803-205H158Zm0-75h645v-405H158v405Zm163-45h318v-75H321v75ZM203-445h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75ZM203-565h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75Zm120 0h75v-75h-75v75ZM158-280v-405 405Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "swipe_vertical". With `filled`, the filled version (active or selected state). */
export function SwipeVerticalIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M658-127q-23 8-46.5 7.5T566-131L304-253l18-40q10-20 28-32.5t40-14.5l68-5-112-307q-6-16 1-30.5t23-20.5q16-6 30.5 1t20.5 23l96 263 38-14-37-103q-6-16-1-35.5t21-25.5q16-6 30.5 1t20.5 23l41 113 37-14-27-75q-6-16 1-30.5t23-20.5q16-6 30.5 1t20.5 23l27 75 38-14q-6-16 1-30.5t23-20.5q16-6 30.5 1t20.5 23l55 150q23 63-4.5 122.5T815-184l-157 57ZM80-80v-60h81q-59-72-90-159T40-480q0-94 31-181t90-159H80v-60h200v200h-60v-116q-58 66-89 147t-31 169q0 88 31 169t89 147v-116h60v200H80Z' : 'M80-80v-60h81q-59-72-90-159T40-480q0-94 31-181t90-159H80v-60h200v200h-60v-116q-58 66-89 147t-31 169q0 88 31 169t89 147v-116h60v200H80Zm578-47q-23 8-46.5 7.5T566-131L304-253l18-40q10-20 28-32.5t40-14.5l68-5-112-307q-6-16 1-30.5t23-20.5q16-6 30.5 1t20.5 23l148 407-100 7 131 61q7 3 15 3.5t15-1.5l157-57q31-11 45-41.5t3-61.5l-55-150q-6-16 1-30.5t23-20.5q16-6 30.5 1t20.5 23l55 150q23 63-4.5 122.5T815-184l-157 57Zm-90-265-54-151q-6-16 1-30.5t23-20.5q16-6 30.5 1t20.5 23l55 150-76 28Zm113-41-41-113q-6-16 1-30.5t23-20.5q16-6 30.5 1t20.5 23l41 112-75 28Zm8 88Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M650.5-137q-22 8-45 7.25T561-141L293.5-266l13.5-35q8.5-21.5 27-34.5t41-13.5l80-1.5-109-300q-5.5-15 1-28.5t21.5-19q15-5.5 28.75.75T416.5-676L512-412.5l40.5-15-40.5-112q-5.5-15-1-33.75t19.5-24.25q15-5.5 28.75 1T578.5-575L623-452.5l39.5-15L632-552q-5.5-15 1-28.75T654.5-600q15-5.5 28.5 1t19 21.5l31 84.5 40-14.5-3.5-9.5q-5.5-15 1-28.75T792-565q15-5.5 28.75 1T840-542.5l54.5 149q22.5 62-4.75 120.75T800.5-191.5l-150 54.5ZM90-90v-55h81q-58-71.5-89-157T51-480q0-92.5 31.25-178t89.25-157H90v-55h192.5v192.5h-55v-118q-57.5 66-89.5 146.75T106-480q0 88 32 168.5T227.5-165v-117h55v192H90Z' : 'M90-90v-55h81q-58-71.5-89-157T51-480q0-92.5 31.25-178t89.25-157H90v-55h192.5v192.5h-55v-118q-57.5 66-89.5 146.75T106-480q0 88 32 168.5T227.5-165v-117h55v192H90Zm560.5-47q-22 8-45 7.25T561-141L293.5-266l13.5-35q8.5-21.5 27-34.5t41-13.5l80-1.5-109-300q-5.5-15 1-28.5t21.5-19q15-5.5 28.75.75T416.5-676l143 393.5-118 3 151 70.5q7.5 3.5 16 3.75t16-2.25l150-54.5q32-11.5 46.5-42.75t3-63.25l-54.5-149q-5.5-15 1-28.75T792-565q15-5.5 28.75 1T840-542.5l54.5 149q22.5 62-4.75 120.75T800.5-191.5l-150 54.5ZM561-402.5l-53-147q-5.5-15 1-28.75t21.5-19.25q15-5.5 28.75 1T578.5-575L632-428.5l-71 26Zm110.5-40L632-552q-5.5-15 1-28.75T654.5-600q15-5.5 28.5 1t19 21.5l40 109-70.5 26Zm13.5 92Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "today". With `filled`, the filled version (active or selected state). */
export function TodayIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M360-300q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29ZM200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Z' : 'M360-300q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29ZM200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M362-307q-40.74 0-68.87-28.13Q265-363.26 265-404q0-40.74 28.13-68.87Q321.26-501 362-501q40.74 0 68.87 28.13Q459-444.74 459-404q0 40.74-28.13 68.87Q402.74-307 362-307ZM204-90q-30.94 0-52.97-22.03Q129-134.06 129-165v-552q0-30.94 22.03-52.97Q173.06-792 204-792h45v-80h75v80h312v-80h75v80h45q30.94 0 52.97 22.03Q831-747.94 831-717v552q0 30.94-22.03 52.97Q786.94-90 756-90H204Zm0-75h552v-393H204v393Z' : 'M362-307q-40.74 0-68.87-28.13Q265-363.26 265-404q0-40.74 28.13-68.87Q321.26-501 362-501q40.74 0 68.87 28.13Q459-444.74 459-404q0 40.74-28.13 68.87Q402.74-307 362-307ZM204-90q-30.94 0-52.97-22.03Q129-134.06 129-165v-552q0-30.94 22.03-52.97Q173.06-792 204-792h45v-80h75v80h312v-80h75v80h45q30.94 0 52.97 22.03Q831-747.94 831-717v552q0 30.94-22.03 52.97Q786.94-90 756-90H204Zm0-75h552v-393H204v393Zm0-468h552v-84H204v84Zm0 0v-84 84Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "archive". With `filled`, the filled version (active or selected state). */
export function ArchiveIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'm480-240 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160ZM200-120q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T250-840h460q18 0 34.5 7.5T772-811l50 61q9 11 13.5 24t4.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Z' : 'm480-240 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160ZM200-640v440h560v-440H200Zm0 520q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T250-840h460q18 0 34.5 7.5T772-811l50 61q9 11 13.5 24t4.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Zm264 300Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'm480-255 155-155-52.5-52.5-65 65V-565h-75v167.5l-65-65L325-410l155 155ZM208-130q-32.5 0-55.25-22.62T130-207v-486q0-12.5 4.25-24.75T146.5-740l49-62q10.5-13.5 25.75-20.75t32.92-7.25h451.66q17.67 0 32.92 7.25T764.5-802l49 62q8 10 12.25 22.25T830-693v485.87q0 32.13-22.84 54.63T752.25-130H208Zm12.5-583H740l-34-42H253.91l-33.41 42Z' : 'm480-255 155-155-52.5-52.5-65 65V-565h-75v167.5l-65-65L325-410l155 155ZM205-638v433h550v-433H205Zm3 508q-32.5 0-55.25-22.62T130-207v-486q0-12.5 4.25-24.75T146.5-740l49-62q10.5-13.5 25.75-20.75t32.92-7.25h451.66q17.67 0 32.92 7.25T764.5-802l49 62q8 10 12.25 22.25T830-693v485.87q0 32.13-22.84 54.63T752.25-130H208Zm12.5-583H740l-34-42H253.91l-33.41 42ZM480-421.5Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "arrow_back". It has no distinct filled version: `filled` does not change it. */
export function ArrowBackIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z'} />
        <path className="mk-icon-grade-n25" d={'M314-442.5 533.5-223 480-170 170-480l310-310 53.5 53L314-517.5h476v75H314Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "arrow_forward". It has no distinct filled version: `filled` does not change it. */
export function ArrowForwardIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M647-440H160v-80h487L423-744l57-56 320 320-320 320-57-56 224-224Z'} />
        <path className="mk-icon-grade-n25" d={'M646-442.5H170v-75h476L426.5-737l53.5-53 310 310-310 310-53.5-53L646-442.5Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "chevron_left". It has no distinct filled version: `filled` does not change it. */
export function ChevronLeftIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z'} />
        <path className="mk-icon-grade-n25" d={'M559-246 325-480l234-234 52 53-181 181 181 181-52 53Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "chevron_right". It has no distinct filled version: `filled` does not change it. */
export function ChevronRightIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z'} />
        <path className="mk-icon-grade-n25" d={'M506-480 325-661l52-53 234 234-234 234-52-53 181-181Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "expand_more". It has no distinct filled version: `filled` does not change it. */
export function ExpandMoreIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z'} />
        <path className="mk-icon-grade-n25" d={'M480-349 246-583l53-53 181 181 181-181 53 53-234 234Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "expand_less". It has no distinct filled version: `filled` does not change it. */
export function ExpandLessIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'m296-345-56-56 240-240 240 240-56 56-184-184-184 184Z'} />
        <path className="mk-icon-grade-n25" d={'m299-349-53-53 234-234 234 234-53 53-181-181-181 181Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "arrow_drop_down". It has no distinct filled version: `filled` does not change it. */
export function ArrowDropDownIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M480-360 280-560h400L480-360Z'} />
        <path className="mk-icon-grade-n25" d={'M480-364 288-557h384L480-364Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "arrow_right". It has no distinct filled version: `filled` does not change it. */
export function ArrowRightIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M400-280v-400l200 200-200 200Z'} />
        <path className="mk-icon-grade-n25" d={'M404-288v-384l192 192-192 192Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "home". With `filled`, the filled version (active or selected state). */
export function HomeIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M160-120v-480l320-240 320 240v480H560v-280H400v280H160Z' : 'M240-200h120v-240h240v240h120v-360L480-740 240-560v360Zm-80 80v-480l320-240 320 240v480H520v-240h-80v240H160Zm320-350Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M169-129v-467.5L480-830l311 233.67V-129H562.5v-276h-165v276H169Z' : 'M244-204h116v-238.5h240V-204h116v-355L480-736 244-559v355Zm-75 75v-467.5L480-830l311 233.67V-129H525v-238.5h-90V-129H169Zm311-341Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "open_in_new". It has no distinct filled version: `filled` does not change it. */
export function OpenInNewIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h560v-280h80v280q0 33-23.5 56.5T760-120H200Zm188-212-56-56 372-372H560v-80h280v280h-80v-144L388-332Z'} />
        <path className="mk-icon-grade-n25" d={'M204-129q-30.94 0-52.97-22.03Q129-173.06 129-204v-552q0-30.94 22.03-52.97Q173.06-831 204-831h273v75H204v552h552v-273h75v273q0 30.94-22.03 52.97Q786.94-129 756-129H204Zm185.5-208L337-389.5 703.5-756H552v-75h279v279h-75v-151.5L389.5-337Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "info". With `filled`, the filled version (active or selected state). */
export function InfoIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z' : 'M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M443-285h75v-234h-75v234Zm36.89-311Q496-596 507-606.89q11-10.9 11-27Q518-650 507.11-661q-10.9-11-27-11Q464-672 453-661.11q-11 10.9-11 27Q442-618 452.89-607q10.9 11 27 11ZM480-90q-80.91 0-152.07-30.76-71.15-30.77-123.79-83.5Q151.5-257 120.75-328.09 90-399.17 90-480q0-80.91 30.76-152.07 30.77-71.15 83.5-123.79Q257-808.5 328.09-839.25 399.17-870 480-870q80.91 0 152.07 30.76 71.15 30.77 123.79 83.5Q808.5-703 839.25-631.91 870-560.83 870-480q0 80.91-30.76 152.07-30.77 71.15-83.5 123.79Q703-151.5 631.91-120.75 560.83-90 480-90Z' : 'M443-285h75v-234h-75v234Zm36.89-311Q496-596 507-606.89q11-10.9 11-27Q518-650 507.11-661q-10.9-11-27-11Q464-672 453-661.11q-11 10.9-11 27Q442-618 452.89-607q10.9 11 27 11ZM480-90q-80.91 0-152.07-30.76-71.15-30.77-123.79-83.5Q151.5-257 120.75-328.09 90-399.17 90-480q0-80.91 30.76-152.07 30.77-71.15 83.5-123.79Q257-808.5 328.09-839.25 399.17-870 480-870q80.91 0 152.07 30.76 71.15 30.77 123.79 83.5Q808.5-703 839.25-631.91 870-560.83 870-480q0 80.91-30.76 152.07-30.77 71.15-83.5 123.79Q703-151.5 631.91-120.75 560.83-90 480-90Zm0-75q131.5 0 223.25-91.75T795-480q0-131.5-91.75-223.25T480-795q-131.5 0-223.25 91.75T165-480q0 131.5 91.75 223.25T480-165Zm0-315Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "warning". With `filled`, the filled version (active or selected state). */
export function WarningIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'm40-120 440-760 440 760H40Zm440-120q17 0 28.5-11.5T520-280q0-17-11.5-28.5T480-320q-17 0-28.5 11.5T440-280q0 17 11.5 28.5T480-240Zm-40-120h80v-200h-80v200Z' : 'm40-120 440-760 440 760H40Zm138-80h604L480-720 178-200Zm302-40q17 0 28.5-11.5T520-280q0-17-11.5-28.5T480-320q-17 0-28.5 11.5T440-280q0 17 11.5 28.5T480-240Zm-40-120h80v-200h-80v200Zm40-100Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'm53-129 427-737 427 737H53Zm426.89-116Q496-245 507-255.89q11-10.9 11-27Q518-299 507.11-310q-10.9-11-27-11Q464-321 453-310.11q-11 10.9-11 27Q442-267 452.89-256q10.9 11 27 11ZM443-360h75v-197h-75v197Z' : 'm53-129 427-737 427 737H53Zm130-75h594L480-716 183-204Zm296.89-41Q496-245 507-255.89q11-10.9 11-27Q518-299 507.11-310q-10.9-11-27-11Q464-321 453-310.11q-11 10.9-11 27Q442-267 452.89-256q10.9 11 27 11ZM443-360h75v-197h-75v197Zm37-100Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "error". With `filled`, the filled version (active or selected state). */
export function ErrorIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M480-280q17 0 28.5-11.5T520-320q0-17-11.5-28.5T480-360q-17 0-28.5 11.5T440-320q0 17 11.5 28.5T480-280Zm-40-160h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z' : 'M480-280q17 0 28.5-11.5T520-320q0-17-11.5-28.5T480-360q-17 0-28.5 11.5T440-320q0 17 11.5 28.5T480-280Zm-40-160h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M479.89-285Q496-285 507-295.89q11-10.9 11-27Q518-339 507.11-350q-10.9-11-27-11Q464-361 453-350.11q-11 10.9-11 27Q442-307 452.89-296q10.9 11 27 11ZM443-440h75v-236h-75v236Zm37 350q-80.91 0-152.07-30.76-71.15-30.77-123.79-83.5Q151.5-257 120.75-328.09 90-399.17 90-480q0-80.91 30.76-152.07 30.77-71.15 83.5-123.79Q257-808.5 328.09-839.25 399.17-870 480-870q80.91 0 152.07 30.76 71.15 30.77 123.79 83.5Q808.5-703 839.25-631.91 870-560.83 870-480q0 80.91-30.76 152.07-30.77 71.15-83.5 123.79Q703-151.5 631.91-120.75 560.83-90 480-90Z' : 'M479.89-285Q496-285 507-295.89q11-10.9 11-27Q518-339 507.11-350q-10.9-11-27-11Q464-361 453-350.11q-11 10.9-11 27Q442-307 452.89-296q10.9 11 27 11ZM443-440h75v-236h-75v236Zm37 350q-80.91 0-152.07-30.76-71.15-30.77-123.79-83.5Q151.5-257 120.75-328.09 90-399.17 90-480q0-80.91 30.76-152.07 30.77-71.15 83.5-123.79Q257-808.5 328.09-839.25 399.17-870 480-870q80.91 0 152.07 30.76 71.15 30.77 123.79 83.5Q808.5-703 839.25-631.91 870-560.83 870-480q0 80.91-30.76 152.07-30.77 71.15-83.5 123.79Q703-151.5 631.91-120.75 560.83-90 480-90Zm0-75q131.5 0 223.25-91.75T795-480q0-131.5-91.75-223.25T480-795q-131.5 0-223.25 91.75T165-480q0 131.5 91.75 223.25T480-165Zm0-315Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "check_circle". With `filled`, the filled version (active or selected state). */
export function CheckCircleIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'm424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z' : 'm424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'm425-301 275-275-53-53-222 222-112-112-53 53 165 165Zm55 211q-80.91 0-152.07-30.76-71.15-30.77-123.79-83.5Q151.5-257 120.75-328.09 90-399.17 90-480q0-80.91 30.76-152.07 30.77-71.15 83.5-123.79Q257-808.5 328.09-839.25 399.17-870 480-870q80.91 0 152.07 30.76 71.15 30.77 123.79 83.5Q808.5-703 839.25-631.91 870-560.83 870-480q0 80.91-30.76 152.07-30.77 71.15-83.5 123.79Q703-151.5 631.91-120.75 560.83-90 480-90Z' : 'm425-301 275-275-53-53-222 222-112-112-53 53 165 165Zm55 211q-80.91 0-152.07-30.76-71.15-30.77-123.79-83.5Q151.5-257 120.75-328.09 90-399.17 90-480q0-80.91 30.76-152.07 30.77-71.15 83.5-123.79Q257-808.5 328.09-839.25 399.17-870 480-870q80.91 0 152.07 30.76 71.15 30.77 123.79 83.5Q808.5-703 839.25-631.91 870-560.83 870-480q0 80.91-30.76 152.07-30.77 71.15-83.5 123.79Q703-151.5 631.91-120.75 560.83-90 480-90Zm0-75q131.5 0 223.25-91.75T795-480q0-131.5-91.75-223.25T480-795q-131.5 0-223.25 91.75T165-480q0 131.5 91.75 223.25T480-165Zm0-315Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "cancel". With `filled`, the filled version (active or selected state). */
export function CancelIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'm336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z' : 'm336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'm338-286 142-142 142 142 52-52-142-142 142-142-52-52-142 142-142-142-52 52 142 142-142 142 52 52ZM480-90q-80.91 0-152.07-30.76-71.15-30.77-123.79-83.5Q151.5-257 120.75-328.09 90-399.17 90-480q0-80.91 30.76-152.07 30.77-71.15 83.5-123.79Q257-808.5 328.09-839.25 399.17-870 480-870q80.91 0 152.07 30.76 71.15 30.77 123.79 83.5Q808.5-703 839.25-631.91 870-560.83 870-480q0 80.91-30.76 152.07-30.77 71.15-83.5 123.79Q703-151.5 631.91-120.75 560.83-90 480-90Z' : 'm338-286 142-142 142 142 52-52-142-142 142-142-52-52-142 142-142-142-52 52 142 142-142 142 52 52ZM480-90q-80.91 0-152.07-30.76-71.15-30.77-123.79-83.5Q151.5-257 120.75-328.09 90-399.17 90-480q0-80.91 30.76-152.07 30.77-71.15 83.5-123.79Q257-808.5 328.09-839.25 399.17-870 480-870q80.91 0 152.07 30.76 71.15 30.77 123.79 83.5Q808.5-703 839.25-631.91 870-560.83 870-480q0 80.91-30.76 152.07-30.77 71.15-83.5 123.79Q703-151.5 631.91-120.75 560.83-90 480-90Zm0-75q131.5 0 223.25-91.75T795-480q0-131.5-91.75-223.25T480-795q-131.5 0-223.25 91.75T165-480q0 131.5 91.75 223.25T480-165Zm0-315Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "visibility". With `filled`, the filled version (active or selected state). */
export function VisibilityIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M480-320q75 0 127.5-52.5T660-500q0-75-52.5-127.5T480-680q-75 0-127.5 52.5T300-500q0 75 52.5 127.5T480-320Zm0-72q-45 0-76.5-31.5T372-500q0-45 31.5-76.5T480-608q45 0 76.5 31.5T588-500q0 45-31.5 76.5T480-392Zm0 192q-146 0-266-81.5T40-500q54-137 174-218.5T480-800q146 0 266 81.5T920-500q-54 137-174 218.5T480-200Z' : 'M480-320q75 0 127.5-52.5T660-500q0-75-52.5-127.5T480-680q-75 0-127.5 52.5T300-500q0 75 52.5 127.5T480-320Zm0-72q-45 0-76.5-31.5T372-500q0-45 31.5-76.5T480-608q45 0 76.5 31.5T588-500q0 45-31.5 76.5T480-392Zm0 192q-146 0-266-81.5T40-500q54-137 174-218.5T480-800q146 0 266 81.5T920-500q-54 137-174 218.5T480-200Zm0-300Zm0 220q113 0 207.5-59.5T832-500q-50-101-144.5-160.5T480-720q-113 0-207.5 59.5T128-500q50 101 144.5 160.5T480-280Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M480-326q72.5 0 123.25-50.75T654-500q0-72.5-50.75-123.25T480-674q-72.5 0-123.25 50.75T306-500q0 72.5 50.75 123.25T480-326Zm.12-68Q436-394 405-424.88q-31-30.88-31-75Q374-544 404.88-575q30.88-31 75-31Q524-606 555-575.12q31 30.88 31 75Q586-456 555.12-425q-30.88 31-75 31ZM480-208q-142.5 0-259-79.75T51-500q53.5-132.5 170-212.25T480-792q142.5 0 259 79.75T909-500q-53.5 132.5-170 212.25T480-208Z' : 'M480-326q72.5 0 123.25-50.75T654-500q0-72.5-50.75-123.25T480-674q-72.5 0-123.25 50.75T306-500q0 72.5 50.75 123.25T480-326Zm.12-68Q436-394 405-424.88q-31-30.88-31-75Q374-544 404.88-575q30.88-31 75-31Q524-606 555-575.12q31 30.88 31 75Q586-456 555.12-425q-30.88 31-75 31ZM480-208q-142.5 0-259-79.75T51-500q53.5-132.5 170-212.25T480-792q142.5 0 259 79.75T909-500q-53.5 132.5-170 212.25T480-208Zm0-292Zm0 217q111 0 204.5-58.5T827-500q-49-100-142.5-158.5T480-717q-111 0-204.5 58.5T133-500q49 100 142.5 158.5T480-283Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "visibility_off". With `filled`, the filled version (active or selected state). */
export function VisibilityOffIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M792-56 624-222q-35 11-70.5 16.5T480-200q-151 0-269-83.5T40-500q21-53 53-98.5t73-81.5L56-792l56-56 736 736-56 56ZM480-320q11 0 20.5-1t20.5-4L305-541q-3 11-4 20.5t-1 20.5q0 75 52.5 127.5T480-320Zm292 18L645-428q7-17 11-34.5t4-37.5q0-75-52.5-127.5T480-680q-20 0-37.5 4T408-664L306-766q41-17 84-25.5t90-8.5q151 0 269 83.5T920-500q-23 59-60.5 109.5T772-302ZM587-486 467-606q28-5 51.5 4.5T559-574q17 18 24.5 41.5T587-486Z' : 'm644-428-58-58q9-47-27-88t-93-32l-58-58q17-8 34.5-12t37.5-4q75 0 127.5 52.5T660-500q0 20-4 37.5T644-428Zm128 126-58-56q38-29 67.5-63.5T832-500q-50-101-143.5-160.5T480-720q-29 0-57 4t-55 12l-62-62q41-17 84-25.5t90-8.5q151 0 269 83.5T920-500q-23 59-60.5 109.5T772-302Zm20 246L624-222q-35 11-70.5 16.5T480-200q-151 0-269-83.5T40-500q21-53 53-98.5t73-81.5L56-792l56-56 736 736-56 56ZM222-624q-29 26-53 57t-41 67q50 101 143.5 160.5T480-280q20 0 39-2.5t39-5.5l-36-38q-11 3-21 4.5t-21 1.5q-75 0-127.5-52.5T300-500q0-11 1.5-21t4.5-21l-84-82Zm319 93Zm-151 75Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M787-69 623.5-230.5q-33.5 11-69.25 16.75T480-208q-147 0-262-81.5T51-500q21-52 53-96.75T176-677L68-789l52-52 720 720-53 52ZM480-326q11 0 21.75-1.25t21.75-4.25l-212-211q-3 11-4.25 21.25T306-500q0 73 50.5 123.5T480-326Zm282 20.5L639-428q7.5-16.5 11.25-34.75T654-500q0-73-50.5-123.5T480-674q-19 0-37 3.75t-35 11.75l-100-100q39.5-16.5 83-25t89-8.5q147 0 262 81.5T909-500q-23 57-59.75 106.75T762-305.5Zm-177.5-177L463-604q28.5-5 52.5 3.75t41 26.75Q574-556 581.75-532t2.75 49.5Z' : 'M638.5-428 584-482.5q10-51-27.25-91.25T462.5-604L408-658.5q17-8 35-11.75t37-3.75q73 0 123.5 50.5T654-500q0 19-3.75 37.25T638.5-428ZM762-305.5 708.5-358q37-28 67.25-63T827-500q-49-99.5-141.25-158.25T480-717q-28 0-57.5 4.5t-56 12.5L308-758.5q39.5-16.5 83-25t89-8.5q147 0 262 81.5T909-500q-23 57-59.75 106.75T762-305.5ZM787-69 623.5-230.5q-33.5 11-69.25 16.75T480-208q-147 0-262-81.5T51-500q21-52 53-96.75T176-677L68-789l52-52 720 720-53 52ZM229-625q-29 25-54 57t-42 68q49 99.5 141.25 158.25T480-283q21.5 0 42.25-2.5T562-292l-38-40q-11 3-22 4.5t-22 1.5q-73 0-123.5-50.5T306-500q0-11 1.5-21.5T312-543l-83-82Zm308.5 96Zm-142 70.5Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "star". With `filled`, the filled version (active or selected state). */
export function StarIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'm233-120 65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Z' : 'm354-287 126-76 126 77-33-144 111-96-146-13-58-136-58 135-146 13 111 97-33 143ZM233-120l65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Zm247-350Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M236.5-125 301-402 86-588l283.5-24.5 110.5-261 110.5 261L874-588 659-402l64.5 277L480-272 236.5-125Z' : 'M350-281.5 480-360l130 79-34.5-148 115-99-151-13.5-59.5-140L420.5-542l-151 13 115 99.5-34.5 148ZM236.5-125 301-402 86-588l283.5-24.5 110.5-261 110.5 261L874-588 659-402l64.5 277L480-272 236.5-125ZM480-471Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "favorite". With `filled`, the filled version (active or selected state). */
export function FavoriteIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'm480-120-58-52q-101-91-167-157T150-447.5Q111-500 95.5-544T80-634q0-94 63-157t157-63q52 0 99 22t81 62q34-40 81-62t99-22q94 0 157 63t63 157q0 46-15.5 90T810-447.5Q771-395 705-329T538-172l-58 52Z' : 'm480-120-58-52q-101-91-167-157T150-447.5Q111-500 95.5-544T80-634q0-94 63-157t157-63q52 0 99 22t81 62q34-40 81-62t99-22q94 0 157 63t63 157q0 46-15.5 90T810-447.5Q771-395 705-329T538-172l-58 52Zm0-108q96-86 158-147.5t98-107q36-45.5 50-81t14-70.5q0-60-40-100t-100-40q-47 0-87 26.5T518-680h-76q-15-41-55-67.5T300-774q-60 0-100 40t-40 100q0 35 14 70.5t50 81q36 45.5 98 107T480-228Zm0-273Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'm480-131-54-48.5q-99.27-89.57-164.13-154.54Q197-399 158.72-450.4q-38.29-51.4-53.5-94.48Q90-587.96 90-633q0-91.01 61-152 60.99-61 152-61 51.29 0 97.64 22Q447-802 480-761q34.5-41 80-63t97-22q91.01 0 152 61 61 60.99 61 152 0 45.04-15.22 88.12-15.21 43.08-53.5 94.48Q763-399 698.13-334.04 633.27-269.07 534-179.5L480-131Z' : 'm480-131-54-48.5q-99.27-89.57-164.13-154.54Q197-399 158.72-450.4q-38.29-51.4-53.5-94.48Q90-587.96 90-633q0-91.01 61-152 60.99-61 152-61 51.29 0 97.64 22Q447-802 480-761q34.5-41 80-63t97-22q91.01 0 152 61 61 60.99 61 152 0 45.04-15.22 88.12-15.21 43.08-53.5 94.48Q763-399 698.13-334.04 633.27-269.07 534-179.5L480-131Zm0-101q94-85 155-145.5T731.5-483q35.5-45 49.5-80.18 14-35.18 14-69.86 0-59.46-39.36-98.71Q716.28-771 657.25-771q-46.25 0-86 26.5t-56.25 69h-70q-16.5-42.5-56.25-69t-86-26.5q-59.03 0-98.39 39.25T165-633.04q0 34.68 14 69.86T228.5-483Q264-438 325-377.5T480-232Zm0-269.5Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "bookmark". With `filled`, the filled version (active or selected state). */
export function BookmarkIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M200-120v-640q0-33 23.5-56.5T280-840h400q33 0 56.5 23.5T760-760v640L480-240 200-120Z' : 'M200-120v-640q0-33 23.5-56.5T280-840h400q33 0 56.5 23.5T760-760v640L480-240 200-120Zm80-122 200-86 200 86v-518H280v518Zm0-518h400-400Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M208-132v-624q0-30.94 22.03-52.97Q252.06-831 283-831h394q30.94 0 52.97 22.03Q752-786.94 752-756v624L480-248 208-132Z' : 'M208-132v-624q0-30.94 22.03-52.97Q252.06-831 283-831h394q30.94 0 52.97 22.03Q752-786.94 752-756v624L480-248 208-132Zm75-114 197-85 197 85v-510H283v510Zm0-510h394-394Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "inbox". With `filled`, the filled version (active or selected state). */
export function InboxIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm280-200q38 0 69-22t43-58h168v-360H200v360h168q12 36 43 58t69 22Z' : 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-120H640q-30 38-71.5 59T480-240q-47 0-88.5-21T320-320H200v120Zm280-120q38 0 69-22t43-58h168v-360H200v360h168q12 36 43 58t69 22ZM200-200h560-560Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M204-129q-30.94 0-52.97-22.03Q129-173.06 129-204v-552q0-30.94 22.03-52.97Q173.06-831 204-831h552q30.94 0 52.97 22.03Q831-786.94 831-756v552q0 30.94-22.03 52.97Q786.94-129 756-129H204Zm277-191q36.5 0 66.75-21.5T593-399h163v-357H204v357h164q15 36 45.75 57.5T481-320Z' : 'M204-129q-30.94 0-52.97-22.03Q129-173.06 129-204v-552q0-30.94 22.03-52.97Q173.06-831 204-831h552q30.94 0 52.97 22.03Q831-786.94 831-756v552q0 30.94-22.03 52.97Q786.94-129 756-129H204Zm0-75h552v-120H635q-28.5 37-68.59 58-40.1 21-85.5 21-45.41 0-85.91-21t-69-58H204v120Zm277-116q36.5 0 66.75-21.5T593-399h163v-357H204v357h164q15 36 45.75 57.5T481-320ZM204-204h552-552Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "mail". With `filled`, the filled version (active or selected state). */
export function MailIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280 320-200v-80L480-520 160-720v80l320 200Z' : 'M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M165-169q-30.94 0-52.97-22.03Q90-213.06 90-244v-472q0-30.94 22.03-52.97Q134.06-791 165-791h630q30.94 0 52.97 22.03Q870-746.94 870-716v472q0 30.94-22.03 52.97Q825.94-169 795-169H165Zm315-274.5L795-641v-75L480-519 165-716v75l315 197.5Z' : 'M165-169q-30.94 0-52.97-22.03Q90-213.06 90-244v-472q0-30.94 22.03-52.97Q134.06-791 165-791h630q30.94 0 52.97 22.03Q870-746.94 870-716v472q0 30.94-22.03 52.97Q825.94-169 795-169H165Zm315-274.5L165-641v397h630v-397L480-443.5Zm0-75.5 314-197H166l314 197ZM165-641v-75 472-397Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "drafts". With `filled`, the filled version (active or selected state). */
export function DraftsIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'm480-920 362 216q18 11 28 30t10 40v434q0 33-23.5 56.5T800-120H160q-33 0-56.5-23.5T80-200v-434q0-21 10-40t28-30l362-216Zm0 466 312-186-312-186-312 186 312 186Z' : 'm480-920 362 216q18 11 28 30t10 40v434q0 33-23.5 56.5T800-120H160q-33 0-56.5-23.5T80-200v-434q0-21 10-40t28-30l362-216Zm0 466 312-186-312-186-312 186 312 186Zm0 94L160-552v352h640v-352L480-360Zm0 160h320-640 320Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'm480-909 355 211q17.5 10 26.25 28.25T870-632v427q0 31-22 53t-53 22H165q-31 0-53-22t-22-53v-427q0-19.5 8.75-37.75T125-698l355-211Zm0 454 309-183-309-183.5L171-638l309 183Z' : 'm480-909 355 211q17.5 10 26.25 28.25T870-632v427q0 30.94-22.03 52.97Q825.94-130 795-130H165q-30.94 0-52.97-22.03Q90-174.06 90-205v-427q0-19.5 8.75-37.75T125-698l355-211Zm0 454 309-183-309-183.5L171-638l309 183Zm0 88L165-555.5V-205h630v-350.5L480-367Zm0 162h315-630 315Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "send". With `filled`, the filled version (active or selected state). */
export function SendIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M120-160v-240l320-80-320-80v-240l760 320-760 320Z' : 'M120-160v-640l760 320-760 320Zm80-120 474-200-474-200v140l240 60-240 60v140Zm0 0v-400 400Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M128-169.5V-404l308-76.5L128-557v-234.5l736 311-736 311Z' : 'M128-169.5v-622l736 311-736 311Zm75-113 467-198-467-198v140l233 58-233 58v140Zm0 0v-396 396Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "reply". It has no distinct filled version: `filled` does not change it. */
export function ReplyIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M760-200v-160q0-50-35-85t-85-35H273l144 144-57 56-240-240 240-240 57 56-144 144h367q83 0 141.5 58.5T840-360v160h-80Z'} />
        <path className="mk-icon-grade-n25" d={'M755-210v-152.5q0-50-35-85t-85-35H273.5l144 144L364-286 130-520l234-234 53.5 52.5-144 144h361.53q80.97 0 137.97 57.25t57 137.75V-210h-75Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "attach_file". It has no distinct filled version: `filled` does not change it. */
export function AttachFileIcon({ filled: _filled, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={'M720-330q0 104-73 177T470-80q-104 0-177-73t-73-177v-370q0-75 52.5-127.5T400-880q75 0 127.5 52.5T580-700v350q0 46-32 78t-78 32q-46 0-78-32t-32-78v-370h80v370q0 13 8.5 21.5T470-320q13 0 21.5-8.5T500-350v-350q-1-42-29.5-71T400-800q-42 0-71 29t-29 71v370q-1 71 49 120.5T470-160q70 0 119-49.5T640-330v-390h80v390Z'} />
        <path className="mk-icon-grade-n25" d={'M717-333q0 101.09-70.5 172.04Q576-90 475-90t-171.5-70.96Q233-231.91 233-333v-362q0-72.92 50.75-123.96Q334.5-870 407-870t123 51.25Q580.5-767.5 580.5-695v342.5q0 44-30.67 75-30.66 31-74.75 31-44.08 0-74.83-31t-30.75-75V-713h75v360.5q0 13 8.7 22t22 9q13.3 0 21.8-8.78 8.5-8.79 8.5-22.22V-695q-.5-42-28.71-71-28.22-29-69.8-29-41.57 0-70.28 29T308-695v362q-.5 70 48.25 119t118.86 49q69.12 0 117.51-49Q641-263 642-333v-380h75v380Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "article". With `filled`, the filled version (active or selected state). */
export function ArticleIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm80-160h280v-80H280v80Zm0-160h400v-80H280v80Zm0-160h400v-80H280v80Z' : 'M280-280h280v-80H280v80Zm0-160h400v-80H280v80Zm0-160h400v-80H280v80Zm-80 480q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm0-560v560-560Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M204-129q-30.94 0-52.97-22.03Q129-173.06 129-204v-552q0-30.94 22.03-52.97Q173.06-831 204-831h552q30.94 0 52.97 22.03Q831-786.94 831-756v552q0 30.94-22.03 52.97Q786.94-129 756-129H204Zm81-157h272v-75H285v75Zm0-157h390v-75H285v75Zm0-157h390v-75H285v75Z' : 'M285-286h272v-75H285v75Zm0-157h390v-75H285v75Zm0-157h390v-75H285v75Zm-81 471q-30.94 0-52.97-22.03Q129-173.06 129-204v-552q0-30.94 22.03-52.97Q173.06-831 204-831h552q30.94 0 52.97 22.03Q831-786.94 831-756v552q0 30.94-22.03 52.97Q786.94-129 756-129H204Zm0-75h552v-552H204v552Zm0-552v552-552Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "chat_bubble". With `filled`, the filled version (active or selected state). */
export function ChatBubbleIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M80-80v-720q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H240L80-80Z' : 'M80-80v-720q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H240L80-80Zm126-240h594v-480H160v525l46-45Zm-46 0v-480 480Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M90-95v-701q0-30.94 22.03-52.97Q134.06-871 165-871h630q30.94 0 52.97 22.03Q870-826.94 870-796v472q0 30.94-22.03 52.97Q825.94-249 795-249H244L90-95Z' : 'M90-95v-701q0-30.94 22.03-52.97Q134.06-871 165-871h630q30.94 0 52.97 22.03Q870-826.94 870-796v472q0 30.94-22.03 52.97Q825.94-249 795-249H244L90-95Zm122.5-229H795v-472H165v519l47.5-47Zm-47.5 0v-472 472Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "group". With `filled`, the filled version (active or selected state). */
export function GroupIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M40-160v-112q0-34 17.5-62.5T104-378q62-31 126-46.5T360-440q66 0 130 15.5T616-378q29 15 46.5 43.5T680-272v112H40Zm720 0v-120q0-44-24.5-84.5T666-434q51 6 96 20.5t84 35.5q36 20 55 44.5t19 53.5v120H760ZM360-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm400-160q0 66-47 113t-113 47q-11 0-28-2.5t-28-5.5q27-32 41.5-71t14.5-81q0-42-14.5-81T544-792q14-5 28-6.5t28-1.5q66 0 113 47t47 113Z' : 'M40-160v-112q0-34 17.5-62.5T104-378q62-31 126-46.5T360-440q66 0 130 15.5T616-378q29 15 46.5 43.5T680-272v112H40Zm720 0v-120q0-44-24.5-84.5T666-434q51 6 96 20.5t84 35.5q36 20 55 44.5t19 53.5v120H760ZM360-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm400-160q0 66-47 113t-113 47q-11 0-28-2.5t-28-5.5q27-32 41.5-71t14.5-81q0-42-14.5-81T544-792q14-5 28-6.5t28-1.5q66 0 113 47t47 113ZM120-240h480v-32q0-11-5.5-20T580-306q-54-27-109-40.5T360-360q-56 0-111 13.5T140-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T440-640q0-33-23.5-56.5T360-720q-33 0-56.5 23.5T280-640q0 33 23.5 56.5T360-560Zm0 320Zm0-400Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M54.5-173v-106q0-33 16.75-60.25T116.5-381q61-30 123.5-45.25t126-15.25q63.5 0 125.75 15.25T615-381q28.5 14.5 45.25 41.75T677-279v106H54.5Zm701 0v-113q0-43.5-24.25-82.25T663-434.5q48.5 6 91.25 19.75t80.25 34.25Q869-362 887.25-338t18.25 52v113h-150ZM366-479q-64 0-109-45t-45-109q0-64 45-109t109-45q64 0 109 45t45 109q0 64-45 109t-109 45Zm382-154.5q0 63.5-45 108.75T594-479.5q-9.5 0-25.25-2.25T543-487q26.5-30.5 40.75-68T598-633.5q0-40.5-14.25-78.25T543-780q12.5-4.5 25.5-5.75T594-787q64 0 109 45t45 108.5Z' : 'M54.5-173v-106q0-33 16.75-60.25t45.27-41.76Q177.5-411 240-426.25q62.5-15.25 126-15.25t125.75 15.25Q554-411 614.98-381.01q28.52 14.51 45.27 41.76Q677-312 677-279v106H54.5Zm701 0v-113q0-43.5-24.25-82.25T663-434.5q48.5 6 91.25 19.75t80.25 34.25Q869-362 887.25-338t18.25 52v113h-150ZM366-479q-64 0-109-45t-45-109q0-64 45-109t109-45q64 0 109 45t45 109q0 64-45 109t-109 45Zm382-154.5q0 63.53-45 108.76-45 45.24-109 45.24-9.5 0-25.18-2.34-15.68-2.35-25.82-5.16 26.52-30.69 40.76-68.1Q598-592.5 598-633.25q0-40.75-14.25-78.5T543-780q12.5-4.5 25.5-5.75T594-787q64 0 109 45.09t45 108.41ZM129.5-248H602v-31q0-11.19-5.5-20.34-5.5-9.16-15-14.16Q528-340 474.33-353.25 420.65-366.5 366-366.5q-54.82 0-108.66 13.25Q203.5-340 150-313.5q-9.5 5-15 14.16-5.5 9.15-5.5 20.34v31Zm236.44-306q32.56 0 55.81-23.19T445-632.94q0-32.56-23.19-55.81T366.06-712q-32.56 0-55.81 23.19T287-633.06q0 32.56 23.19 55.81T365.94-554Zm.06 306Zm0-385Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "person". With `filled`, the filled version (active or selected state). */
export function PersonIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-160v-112q0-34 17.5-62.5T224-378q62-31 126-46.5T480-440q66 0 130 15.5T736-378q29 15 46.5 43.5T800-272v112H160Z' : 'M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-160v-112q0-34 17.5-62.5T224-378q62-31 126-46.5T480-440q66 0 130 15.5T736-378q29 15 46.5 43.5T800-272v112H160Zm80-80h480v-32q0-11-5.5-20T700-306q-54-27-109-40.5T480-360q-56 0-111 13.5T260-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T560-640q0-33-23.5-56.5T480-720q-33 0-56.5 23.5T400-640q0 33 23.5 56.5T480-560Zm0-80Zm0 400Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M480-479q-64.5 0-109.75-45.25T325-634q0-64.5 45.25-109.75T480-789q64.5 0 109.75 45.25T635-634q0 64.5-45.25 109.75T480-479ZM169-173v-106q0-33 16.75-60.25T231-381q61-30 123.25-45.25T480-441.5q63.5 0 125.75 15.25T729-381q28.5 14.5 45.25 41.75T791-279v106H169Z' : 'M480-479q-64.5 0-109.75-45.25T325-634q0-64.5 45.25-109.75T480-789q64.5 0 109.75 45.25T635-634q0 64.5-45.25 109.75T480-479ZM169-173v-106q0-33 16.75-60.25t45.27-41.76Q292-411 354.25-426.25 416.5-441.5 480-441.5t125.75 15.25Q668-411 728.98-381.01q28.52 14.51 45.27 41.76Q791-312 791-279v106H169Zm75-75h472v-31q0-11.19-5.5-20.34-5.5-9.16-15-14.16Q642-340 588.33-353.25 534.65-366.5 480-366.5q-55 0-108.5 13.25t-107 39.75q-9.5 5-15 14.16-5.5 9.15-5.5 20.34v31Zm236-306q33 0 56.5-23.5T560-634q0-33-23.5-56.5T480-714q-33 0-56.5 23.5T400-634q0 33 23.5 56.5T480-554Zm0-80Zm0 386Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "schedule". With `filled`, the filled version (active or selected state). */
export function ScheduleIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'm612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z' : 'm612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'm611-296 53-53-146-146.22V-677h-75v212l168 169ZM480-90q-80.91 0-152.07-30.76-71.15-30.77-123.79-83.5Q151.5-257 120.75-328.09 90-399.17 90-480q0-80.91 30.76-152.07 30.77-71.15 83.5-123.79Q257-808.5 328.09-839.25 399.17-870 480-870q80.91 0 152.07 30.76 71.15 30.77 123.79 83.5Q808.5-703 839.25-631.91 870-560.83 870-480q0 80.91-30.76 152.07-30.77 71.15-83.5 123.79Q703-151.5 631.91-120.75 560.83-90 480-90Z' : 'm611-296 53-53-146-146.22V-677h-75v212l168 169ZM480-90q-80.91 0-152.07-30.76-71.15-30.77-123.79-83.5Q151.5-257 120.75-328.09 90-399.17 90-480q0-80.91 30.76-152.07 30.77-71.15 83.5-123.79Q257-808.5 328.09-839.25 399.17-870 480-870q80.91 0 152.07 30.76 71.15 30.77 123.79 83.5Q808.5-703 839.25-631.91 870-560.83 870-480q0 80.91-30.76 152.07-30.77 71.15-83.5 123.79Q703-151.5 631.91-120.75 560.83-90 480-90Zm0-390Zm0 315q130.5 0 222.75-92.25T795-480q0-130.5-92.25-222.75T480-795q-130.5 0-222.75 92.25T165-480q0 130.5 92.25 222.75T480-165Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "mark_email_read". With `filled`, the filled version (active or selected state). */
export function MarkEmailReadIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M638-80 468-250l56-56 114 114 226-226 56 56L638-80Zm-478-80q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v174L639-305 524-420 355-251l91 91H160Zm320-280 320-200v-80L480-520 160-720v80l320 200Z' : 'M638-80 468-250l56-56 114 114 226-226 56 56L638-80ZM480-520l320-200H160l320 200Zm0 80L160-640v400h206l80 80H160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v174l-80 80v-174L480-440Zm0 0Zm0-80Zm0 80Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M634-88 469-253l53-53 112 112 222-222 53 53L634-88Zm-469-80q-31 0-53-22t-22-53v-472q0-31 22-53t53-22h630q31 0 53 22t22 53v179.5L634.5-300 522-412.5l-159 159 85.5 85.5H165Zm315-274 315-198v-75L480-518 165-715v75l315 198Z' : 'M634-88 469-253l53-53 112 112 222-222 53 53L634-88ZM480-518l314-197H166l314 197Zm0 76L165-640v397h208.5l75 75H165q-30.94 0-52.97-22.03Q90-212.06 90-243v-472q0-30.94 22.03-52.97Q134.06-790 165-790h630q30.94 0 52.97 22.03Q870-745.94 870-715v179.5l-75 75V-640L480-442Zm0 .5Zm0-76.5Zm0 76Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "mark_email_unread". With `filled`, the filled version (active or selected state). */
export function MarkEmailUnreadIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M760-640q-50 0-85-35t-35-85q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35ZM160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h404q-4 20-4 40t4 40q7 32 23 59.5t39 48.5l-146 92-320-200v80l320 200 211-132q17 6 34 9t35 3q32 0 63-10t57-30v360q0 33-23.5 56.5T800-160H160Z' : 'M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h404q-4 20-4 40t4 40H160l320 200 146-91q14 13 30.5 22.5T691-572L480-440 160-640v400h640v-324q23-5 43-14t37-22v360q0 33-23.5 56.5T800-160H160Zm0-560v480-480Zm600 80q-50 0-85-35t-35-85q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M759.97-642.5q-48.97 0-83.22-34.28t-34.25-83.25q0-48.97 34.28-83.22t83.25-34.25q48.97 0 83.22 34.28t34.25 83.25q0 48.97-34.28 83.22t-83.25 34.25ZM165-169q-30.94 0-52.97-22.03Q90-213.06 90-244v-472q0-30.94 22.03-52.97Q134.06-791 165-791h400q-3 18.5-2.5 37.5t5 37.5q7.5 30.5 23.06 56.73 15.57 26.24 37.94 46.27L480-519 165-716.5v75.5l315 197.5 210-132q17.25 6.5 34.49 9.75 17.25 3.25 35.51 3.25 29.11 0 57.3-8.5 28.2-8.5 52.7-25.5V-244q0 30.94-22.03 52.97Q825.94-169 795-169H165Z' : 'M165-169q-30.94 0-52.97-22.03Q90-213.06 90-244v-472q0-30.94 22.03-52.97Q134.06-791 165-791h400q-3 18.5-2.5 37.5t5 37.5H166l314 197 148.5-93q13.5 12 29.03 21.13Q673.06-581.73 690-575L480-443.5 165-641v397h630v-321.5q21-4 39.75-11.75T870-596.5V-244q0 30.94-22.03 52.97Q825.94-169 795-169H165Zm0-547v472-472Zm594.97 73.5q-48.97 0-83.22-34.28t-34.25-83.25q0-48.97 34.28-83.22t83.25-34.25q48.97 0 83.22 34.28t34.25 83.25q0 48.97-34.28 83.22t-83.25 34.25Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "person_add". With `filled`, the filled version (active or selected state). */
export function PersonAddIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M720-400v-120H600v-80h120v-120h80v120h120v80H800v120h-80Zm-360-80q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM40-160v-112q0-34 17.5-62.5T104-378q62-31 126-46.5T360-440q66 0 130 15.5T616-378q29 15 46.5 43.5T680-272v112H40Z' : 'M720-400v-120H600v-80h120v-120h80v120h120v80H800v120h-80Zm-360-80q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM40-160v-112q0-34 17.5-62.5T104-378q62-31 126-46.5T360-440q66 0 130 15.5T616-378q29 15 46.5 43.5T680-272v112H40Zm80-80h480v-32q0-11-5.5-20T580-306q-54-27-109-40.5T360-360q-56 0-111 13.5T140-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T440-640q0-33-23.5-56.5T360-720q-33 0-56.5 23.5T280-640q0 33 23.5 56.5T360-560Zm0-80Zm0 400Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M717.5-403v-118h-118v-75h118v-118h75v118h118v75h-118v118h-75ZM361-479q-64.5 0-109.75-45.25T206-634q0-64.5 45.25-109.75T361-789q64.5 0 109.75 45.25T516-634q0 64.5-45.25 109.75T361-479ZM50-173v-106q0-33 16.75-60.25t45.27-41.76Q173-411 235.25-426.25 297.5-441.5 361-441.5t125.75 15.25Q549-411 609.98-381.01q28.52 14.51 45.27 41.76Q672-312 672-279v106H50Z' : 'M717.5-403v-118h-118v-75h118v-118h75v118h118v75h-118v118h-75ZM361-479q-64.5 0-109.75-45.25T206-634q0-64.5 45.25-109.75T361-789q64.5 0 109.75 45.25T516-634q0 64.5-45.25 109.75T361-479ZM50-173v-106q0-33 16.75-60.25t45.27-41.76Q173-411 235.25-426.25 297.5-441.5 361-441.5t125.75 15.25Q549-411 609.98-381.01q28.52 14.51 45.27 41.76Q672-312 672-279v106H50Zm75-75h472v-31q0-11.19-5.5-20.34-5.5-9.16-15-14.16Q523-340 469.33-353.25 415.65-366.5 361-366.5q-55 0-108.5 13.25t-107 39.75q-9.5 5-15 14.16-5.5 9.15-5.5 20.34v31Zm236-306q33 0 56.5-23.5T441-634q0-33-23.5-56.5T361-714q-33 0-56.5 23.5T281-634q0 33 23.5 56.5T361-554Zm0-80Zm0 386Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "group_add". With `filled`, the filled version (active or selected state). */
export function GroupAddIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M500-482q29-32 44.5-73t15.5-85q0-44-15.5-85T500-798q60 8 100 53t40 105q0 60-40 105t-100 53Zm220 322v-120q0-36-16-68.5T662-406q51 18 94.5 46.5T800-280v120h-80Zm80-280v-80h-80v-80h80v-80h80v80h80v80h-80v80h-80Zm-480-40q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM0-160v-112q0-34 17.5-62.5T64-378q62-31 126-46.5T320-440q66 0 130 15.5T576-378q29 15 46.5 43.5T640-272v112H0Z' : 'M500-482q29-32 44.5-73t15.5-85q0-44-15.5-85T500-798q60 8 100 53t40 105q0 60-40 105t-100 53Zm220 322v-120q0-36-16-68.5T662-406q51 18 94.5 46.5T800-280v120h-80Zm80-280v-80h-80v-80h80v-80h80v80h80v80h-80v80h-80Zm-480-40q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM0-160v-112q0-34 17.5-62.5T64-378q62-31 126-46.5T320-440q66 0 130 15.5T576-378q29 15 46.5 43.5T640-272v112H0Zm320-400q33 0 56.5-23.5T400-640q0-33-23.5-56.5T320-720q-33 0-56.5 23.5T240-640q0 33 23.5 56.5T320-560ZM80-240h480v-32q0-11-5.5-20T540-306q-54-27-109-40.5T320-360q-56 0-111 13.5T100-306q-9 5-14.5 14T80-272v32Zm240-400Zm0 400Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M497-481q28-30.5 43.25-70.5T555.5-634q0-42.5-15-82.5T497-787q57.5 8 95.5 51.75t38 101.25q0 57.5-38 101.25T497-481Zm219.5 308v-113.5q0-34.4-15-65.45-15-31.05-40-55.05 48.23 17.4 89.36 44.95Q792-334.5 792-286.33V-173h-75.5ZM792-442.5v-79h-79v-75h79v-79h75v79h79v75h-79v79h-75ZM325.5-479q-64.5 0-109.75-45.25T170.5-634q0-64.5 45.25-109.75T325.5-789q64.5 0 109.75 45.25T480.5-634q0 64.5-45.25 109.75T325.5-479Zm-311 306v-106q0-33 16.75-60.25t45.27-41.76Q137.5-411 199.75-426.25 262-441.5 325.5-441.5t125.75 15.25Q513.5-411 574.48-381.01q28.52 14.51 45.27 41.76Q636.5-312 636.5-279v106h-622Z' : 'M497-481q28-30.5 43.25-70.5T555.5-634q0-42.5-15-82.5T497-787q57.5 8 95.5 51.75t38 101.25q0 57.5-38 101.25T497-481Zm219.5 308v-113.5q0-34.4-15-65.45-15-31.05-40-55.05 48.23 17.4 89.36 44.95Q792-334.5 792-286.33V-173h-75.5ZM792-442.5v-79h-79v-75h79v-79h75v79h79v75h-79v79h-75ZM325.5-479q-64.5 0-109.75-45.25T170.5-634q0-64.5 45.25-109.75T325.5-789q64.5 0 109.75 45.25T480.5-634q0 64.5-45.25 109.75T325.5-479Zm-311 306v-106q0-33 16.75-60.25t45.27-41.76Q137.5-411 199.75-426.25 262-441.5 325.5-441.5t125.75 15.25Q513.5-411 574.48-381.01q28.52 14.51 45.27 41.76Q636.5-312 636.5-279v106h-622Zm311-381q33 0 56.5-23.5t23.5-56.5q0-33-23.5-56.5T325.5-714q-33 0-56.5 23.5T245.5-634q0 33 23.5 56.5t56.5 23.5Zm-236 306h472v-31q0-11.19-5.5-20.34-5.5-9.16-15-14.16-53.5-26.5-107.17-39.75-53.68-13.25-108.33-13.25-55 0-108.5 13.25T110-313.5q-9.5 5-15 14.16-5.5 9.15-5.5 20.34v31Zm236-386Zm0 386Z'} />
      </svg>
    </Icon>
  )
}

/** Material Symbols "event". With `filled`, the filled version (active or selected state). */
export function EventIcon({ filled = false, ...props }: FillableIconProps) {
  return (
    <Icon {...props}>
      <svg viewBox={VIEWBOX} focusable="false">
        <path className="mk-icon-grade-0" d={filled ? 'M580-240q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29ZM200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Z' : 'M580-240q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29ZM200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z'} />
        <path className="mk-icon-grade-n25" d={filled ? 'M580-244q-40.74 0-68.87-28.13Q483-300.26 483-341q0-40.74 28.13-68.87Q539.26-438 580-438q40.74 0 68.87 28.13Q677-381.74 677-341q0 40.74-28.13 68.87Q620.74-244 580-244ZM204-90q-30.94 0-52.97-22.03Q129-134.06 129-165v-552q0-30.94 22.03-52.97Q173.06-792 204-792h45v-80h75v80h312v-80h75v80h45q30.94 0 52.97 22.03Q831-747.94 831-717v552q0 30.94-22.03 52.97Q786.94-90 756-90H204Zm0-75h552v-393H204v393Z' : 'M580-244q-40.74 0-68.87-28.13Q483-300.26 483-341q0-40.74 28.13-68.87Q539.26-438 580-438q40.74 0 68.87 28.13Q677-381.74 677-341q0 40.74-28.13 68.87Q620.74-244 580-244ZM204-90q-30.94 0-52.97-22.03Q129-134.06 129-165v-552q0-30.94 22.03-52.97Q173.06-792 204-792h45v-80h75v80h312v-80h75v80h45q30.94 0 52.97 22.03Q831-747.94 831-717v552q0 30.94-22.03 52.97Q786.94-90 756-90H204Zm0-75h552v-393H204v393Zm0-468h552v-84H204v84Zm0 0v-84 84Z'} />
      </svg>
    </Icon>
  )
}

/** The included icons, for catalogs and tests. */
export const ICONS: ReadonlyArray<{
  name: string
  component: ComponentType<FillableIconProps>
  group: string
  fillable: boolean
}> = [
  { name: 'add', component: AddIcon, group: 'Actions', fillable: false },
  { name: 'close', component: CloseIcon, group: 'Actions', fillable: false },
  { name: 'check', component: CheckIcon, group: 'Actions', fillable: false },
  { name: 'remove', component: RemoveIcon, group: 'Actions', fillable: false },
  { name: 'delete', component: DeleteIcon, group: 'Actions', fillable: true },
  { name: 'edit', component: EditIcon, group: 'Actions', fillable: true },
  { name: 'search', component: SearchIcon, group: 'Actions', fillable: false },
  { name: 'settings', component: SettingsIcon, group: 'Actions', fillable: true },
  { name: 'more_vert', component: MoreVertIcon, group: 'Actions', fillable: false },
  { name: 'menu', component: MenuIcon, group: 'Actions', fillable: false },
  { name: 'menu_open', component: MenuOpenIcon, group: 'Actions', fillable: false },
  { name: 'share', component: ShareIcon, group: 'Actions', fillable: true },
  { name: 'download', component: DownloadIcon, group: 'Actions', fillable: false },
  { name: 'refresh', component: RefreshIcon, group: 'Actions', fillable: false },
  { name: 'keyboard', component: KeyboardIcon, group: 'Actions', fillable: true },
  { name: 'swipe_vertical', component: SwipeVerticalIcon, group: 'Actions', fillable: true },
  { name: 'today', component: TodayIcon, group: 'Actions', fillable: true },
  { name: 'archive', component: ArchiveIcon, group: 'Actions', fillable: true },
  { name: 'arrow_back', component: ArrowBackIcon, group: 'Navigation', fillable: false },
  { name: 'arrow_forward', component: ArrowForwardIcon, group: 'Navigation', fillable: false },
  { name: 'chevron_left', component: ChevronLeftIcon, group: 'Navigation', fillable: false },
  { name: 'chevron_right', component: ChevronRightIcon, group: 'Navigation', fillable: false },
  { name: 'expand_more', component: ExpandMoreIcon, group: 'Navigation', fillable: false },
  { name: 'expand_less', component: ExpandLessIcon, group: 'Navigation', fillable: false },
  { name: 'arrow_drop_down', component: ArrowDropDownIcon, group: 'Navigation', fillable: false },
  { name: 'arrow_right', component: ArrowRightIcon, group: 'Navigation', fillable: false },
  { name: 'home', component: HomeIcon, group: 'Navigation', fillable: true },
  { name: 'open_in_new', component: OpenInNewIcon, group: 'Navigation', fillable: false },
  { name: 'info', component: InfoIcon, group: 'Status', fillable: true },
  { name: 'warning', component: WarningIcon, group: 'Status', fillable: true },
  { name: 'error', component: ErrorIcon, group: 'Status', fillable: true },
  { name: 'check_circle', component: CheckCircleIcon, group: 'Status', fillable: true },
  { name: 'cancel', component: CancelIcon, group: 'Status', fillable: true },
  { name: 'visibility', component: VisibilityIcon, group: 'Status', fillable: true },
  { name: 'visibility_off', component: VisibilityOffIcon, group: 'Status', fillable: true },
  { name: 'star', component: StarIcon, group: 'Favorites', fillable: true },
  { name: 'favorite', component: FavoriteIcon, group: 'Favorites', fillable: true },
  { name: 'bookmark', component: BookmarkIcon, group: 'Favorites', fillable: true },
  { name: 'inbox', component: InboxIcon, group: 'Communication', fillable: true },
  { name: 'mail', component: MailIcon, group: 'Communication', fillable: true },
  { name: 'drafts', component: DraftsIcon, group: 'Communication', fillable: true },
  { name: 'send', component: SendIcon, group: 'Communication', fillable: true },
  { name: 'reply', component: ReplyIcon, group: 'Communication', fillable: false },
  { name: 'attach_file', component: AttachFileIcon, group: 'Communication', fillable: false },
  { name: 'article', component: ArticleIcon, group: 'Communication', fillable: true },
  { name: 'chat_bubble', component: ChatBubbleIcon, group: 'Communication', fillable: true },
  { name: 'group', component: GroupIcon, group: 'Communication', fillable: true },
  { name: 'person', component: PersonIcon, group: 'Communication', fillable: true },
  { name: 'schedule', component: ScheduleIcon, group: 'Communication', fillable: true },
  { name: 'mark_email_read', component: MarkEmailReadIcon, group: 'Communication', fillable: true },
  { name: 'mark_email_unread', component: MarkEmailUnreadIcon, group: 'Communication', fillable: true },
  { name: 'person_add', component: PersonAddIcon, group: 'Communication', fillable: true },
  { name: 'group_add', component: GroupAddIcon, group: 'Communication', fillable: true },
  { name: 'event', component: EventIcon, group: 'Communication', fillable: true },
]

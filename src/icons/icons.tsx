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
]

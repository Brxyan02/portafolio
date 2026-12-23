const trazoB =
  "M77 0V730H301Q407 730 469 679.5Q531 629 531 542Q531 493 509 457Q487 421 449.5 401Q412 381 363 381V385Q416 386 457.5 365.5Q499 345 523.5 305Q548 265 548 208Q548 145 519 98Q490 51 437.5 25.5Q385 0 312 0ZM199 104H304Q359 104 390.5 133.5Q422 163 422 214Q422 265 390.5 296.5Q359 328 304 328H199ZM199 429H299Q349 429 377.5 455.5Q406 482 406 528Q406 574 377.5 600Q349 626 299 626H199Z";
const trazoC =
  "M304 -10Q234 -10 181.5 16.5Q129 43 100.5 91.5Q72 140 72 206V524Q72 591 100.5 639Q129 687 181.5 713.5Q234 740 304 740Q375 740 426.5 713.5Q478 687 507 639Q536 591 536 524H410Q410 576 382.5 603Q355 630 304 630Q253 630 225 603Q197 576 197 525V206Q197 155 225 127.5Q253 100 304 100Q355 100 382.5 127.5Q410 155 410 206H536Q536 141 507 92Q478 43 426.5 16.5Q375 -10 304 -10Z";

export function Logo() {
  return (
    <svg className="logo-marca-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <g id="logo-glifos" transform="translate(10.5 43) scale(0.034 -0.034)">
          <path d={trazoB} />
          <path transform="translate(600 0)" d={trazoC} />
        </g>
      </defs>
      <path className="logo-marco" d="M10 2.5H61.5V46L46 61.5H2.5V10Z" />
      <use className="logo-copia logo-copia-a" href="#logo-glifos" />
      <use className="logo-copia logo-copia-b" href="#logo-glifos" />
      <use className="logo-glifos" href="#logo-glifos" />
      <rect className="logo-cursor" x="36" y="50" width="12" height="3.5" />
    </svg>
  );
}

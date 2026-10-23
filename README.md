# Intorno — il limite, da vicino

Laboratorio dei limiti in italiano: MathJax, grafico SVG, fascia ε azzurra e intorno δ rosa trascinabili, tastiera matematica, dieci esempi e controesempi.

## Apri subito

Apri `intorno.html` nel browser. È un file autonomo: include caratteri e MathJax e funziona anche senza connessione. Non richiede installazione.

## Modifica o pubblica

I sorgenti sono in `public/`: HTML, CSS e JavaScript senza strumenti di compilazione. Puoi caricarne il contenuto su GitHub Pages o su un qualunque hosting statico. Per lavorare localmente: `npm start`, poi apri http://localhost:4173.

`npm test` esegue i controlli del parser e delle condizioni matematiche dei preset. Il file autonomo viene generato da `python3 build.py`.

## Formule

Usa `x`, parentesi, `+ - * / ^`, `sqrt(x)`, `abs(x)` o `|x|`, `exp(x)` o `e^x`, `ln(x)` o `log(x)`, `sin(x)`, `cos(x)`, `pi`, `e`. Sono ammesse moltiplicazioni implicite (`2x`, `3(x+1)`), virgola decimale e simboli `√ × ÷ ² ³`. La formula si aggiorna mentre scrivi; Invio segnala eventuali errori.

## Come usarla

1. Scegli un preset o scrivi una funzione.
2. Scegli x₀, +∞ o −∞; eventualmente il lato.
3. Proponi L oppure un limite infinito.
4. Muovi ε nella fascia azzurra o usa il cursore verticale. Per un limite infinito varia M > 0.
5. Lascia trovare δ automaticamente o trascina i bordi rosa. All’infinito il controllo diventa una soglia positiva A, per x > A oppure x < −A.
6. Nei controesempi, un punto arancione mostra una violazione della condizione. Riduci δ e osserva che resta una violazione.

Ogni ε positiva deve ammettere un δ positivo per poter concludere un limite; una sola fascia non basta. x₀ è sempre escluso e si considera il dominio reale naturale della funzione.

## Precisione matematica

Le certificazioni analitiche riguardano le formule riconosciute e le loro ipotesi: x² e |x| nei punti finiti, il quoziente (x²−1)/(x−1) in 1, 1/x a ±∞ o a 0 dal lato appropriato, exp(x) a −∞, ln(x) a 0 dal dominio e i controesempi con salto e oscillazione. Si sceglie un intorno sufficiente, non necessariamente il più grande.

Le espressioni libere e le configurazioni non riconosciute usano un campionamento numerico su più scale: un candidato non equivale a una dimostrazione. La mancata ricerca numerica non prova l’inesistenza di δ. L’app dichiara l’inesistenza solo nei casi certificati. Il grafico e i numeri mostrati sono approssimati; oscillazioni estremamente rapide e cancellazioni numeriche possono superare la risoluzione grafica.

## Dipendenze

MathJax 3.2.2 (Apache 2.0), DM Sans e Manrope (SIL Open Font License), inclusi in `public/vendor` con le rispettive licenze. L’app non usa servizi remoti, account o archiviazione dei dati.

# Piattaforma del fisioterapista

Prototipo dimostrativo della piattaforma web con cui il fisioterapista segue a distanza i pazienti operati al ginocchio. Fa parte del progetto imprenditoriale per il corso Impresa e Decisioni Strategiche, Politecnico di Milano, a.a. 2026-27.

**Pazienti, misure e kit sono inventati.** Il prototipo non è un dispositivo medico. Soglie, obiettivi e piani di esercizi sono esempi da validare con un fisioterapista.

## Come si apre

Estrai lo zip e fai doppio clic su `index.html`. Non serve installare nulla e funziona anche senza internet.

Ricaricando la pagina, la demo torna allo stato iniziale.

## Cosa si può fare

- **Pazienti:** vedere chi è da controllare e perché, leggere flessione, costanza e ripetizioni corrette, modificare il piano di esercizi, scrivere al paziente, simulare una sessione a casa.
- **Kit:** seguire ogni kit tra uso, sanificazione, controllo e nuova assegnazione.
- **Soglie:** decidere quando la piattaforma segnala un paziente.

## File

| Percorso | Contenuto |
|---|---|
| `index.html` | Struttura della pagina |
| `css/style.css` | Colori, caratteri e impaginazione |
| `js/app.js` | Dati inventati, regole delle segnalazioni, grafici e azioni |
| `fonts/` | Font Atkinson Hyperlegible, con la sua licenza |
| `test/prova_demo.py` | Prova automatica della demo (facoltativa) |

## Modifiche frequenti

Tutte in `js/app.js`:

- **Nome della startup:** la riga `const NOME = 'Nome startup';`, in cima al file.
- **Pazienti e kit di esempio:** la funzione `iniziale()`.
- **Soglie di partenza:** `rules:{giorni:3,calo:10,corrette:70}`, dentro `iniziale()`.
- **Esercizi e piani di partenza:** `ESE` e `MOD`.

## Limiti del prototipo

Non ci sono server, accesso con password né collegamento ai sensori: sessioni, messaggi e invio del piano sono simulati nel browser e non vengono salvati.

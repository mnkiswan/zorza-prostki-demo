import content from './offer.json'
export const {rates}=content
export const stops=[
 ['Piekarnia','Sklep codziennie 6:00–21:00','87 611 21 17','Ełcka 1','Od 1990 roku w naszej rodzinnej piekarni wyrasta chleb na naturalnym zakwasie. Po ciepłe bułki i rogaliki można wpaść już o szóstej rano.','Zadzwoń do piekarni','Chleb na zakwasie|Bułki i rogaliki|Wyroby cukiernicze','Dłonie piekarza formujące bochenek'],
 ['Restauracja','Codziennie 10:00–20:00','514 507 514','Ełcka 1','Gdy w lesie pojawiają się kurki, podajemy je w śmietanie z ziołowymi grzankami albo do pstrąga w prażonych migdałach. Przy telefonie chętnie opowiemy, co dziś w kuchni.','Zamów na wynos','Zestawy śniadaniowe|Krem z cukinii|Pstrąg w migdałach|Gorące maliny z lodami','Kurki na grzance z koperkiem'],
 ['Noclegi','Rezerwacje 9:00–21:00','501 087 523','15-go Lipca 2','Na noc wybierz pokój albo domek przy ul. 15-go Lipca. A rano po drodze do piekarni zajrzyj do restauracji na śniadanie.','Zarezerwuj telefonicznie',`Pokój dla 1–3 lub 5 osób · ${rates.min}–${rates.max} zł|Domek dla 2 lub 3 osób · ${rates.small} zł|Domek dla 4 osób · ${rates.family} zł|Za dobę, bez śniadania. Potwierdź cenę przy rezerwacji.`,'Poranne światło na poduszce']
]
export const tel=(n:string)=>'tel:+48'+n.replaceAll(' ','')

export const preview=import.meta.env.ZORZA_PREVIEW==='yes'
export const titles=preview?[
 ['Na zakwasie','Własnymi rękami','Prosto z pieca','Rogalik na rano','Bułki na drogę'],
 ['Wejście do restauracji','Sala przy ogrodzie','Stół przy oknie','Kawa po obiedzie','Kącik wypoczynkowy'],
 ['W ogrodzie','Wnętrze pensjonatu','Pokój gościnny','Łazienka z wanną','Przy łóżku']
]:[
 ['Na zakwasie','Własnymi rękami','Prosto z pieca','Rogalik na rano','Bułki na drogę'],
 ['Stół przy oknie','Kurki na grzance','Krem z cukinii','Pstrąg w migdałach','Maliny z lodami'],
 ['Domki','Klucz do pokoju','Pokój gościnny','Do poduszki','Kawa o poranku']
]
export const url=(name:string)=> (preview?'/preview/':'/')+name.toLowerCase()+'/'

export const descriptions=[
 'Rodzinna piekarnia w Prostkach od 1990 roku. Chleb na zakwasie, bułki i wypieki przy ul. Ełckiej 1.',
 'Sezonowa kuchnia w Prostkach, dania na wynos i rodzinne przyjęcia przy ul. Ełckiej 1.',
 'Pokoje i domki w Prostkach przy ul. 15-go Lipca 2. Sprawdź ceny za dobę i zapytaj o termin.'
]
export const catalogue=[
 content.bakery,
 content.kitchen,
 [
  ['Pokój',`1, 2, 3 lub 5 osób · ${rates.min}–${rates.max} zł za dobę, zależnie od liczby osób. Zapytaj o układ łóżek.`,10],
  ['Domek nr 4',`Do 2 osób · ${rates.small} zł za dobę za cały domek.`,16],
  ['Domki nr 1 i 2',`Do 3 osób · ${rates.small} zł za dobę za jeden domek.`,15],
  ['Domek nr 3',`Do 4 osób · ${rates.family} zł za dobę za cały domek.`,11]
 ]
] as const
export const reviewLinks=['https://www.tripadvisor.com/Restaurant_Review-g12119430-d10812947-Reviews-Zorza-Prostki_Warmia_Masuria_Province_Northern_Poland.html','https://www.google.com/travel/hotels/entity/CgoIr4fT6L-1tJM9EAE/reviews']

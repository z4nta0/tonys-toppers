


// #region Imports

import { PHO_SIZ_OBJ } from './photo-sizes.ts'; // What: Photo Size Object. Why: Each copy is offered by its true width. How: phoSetFun looks a photo's row up by its file name.

// #endregion Imports



/**
 * photo-sources.ts = Photo Sources
 *
 * @summary
 * What the browser needs to choose between a photo's copies: how wide each
 * place on the home page draws it, and the list that offers the copies by
 * width. The build's preload of the hero's cartoon has to ask for the same
 * copy as the hero's image, so both read these. The file imports no images,
 * since vite.config.ts loads it outside the app, where one can't be imported.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

/**
 * CAR_SIZ_STR = Cartoon Sizes String, FAI_SIZ_STR = Fair Sizes String,
 * POR_SIZ_STR = Portrait Sizes String, PRO_SIZ_STR = Product Sizes String
 *
 * @summary
 * The widths the stylesheets draw each place's photos at, written for an
 * image's sizes attribute, which can't read a custom property. Each is the
 * layout's own arithmetic worked out: the screen's width less the gutters,
 * gaps, and borders, shared between the columns, until the page stops growing
 * at about 1,539px wide. The Products grid fits as many columns as its cards'
 * minimum width allows, six at most, and fewer again on the widest screens,
 * where that minimum keeps growing and the page doesn't. A rem here is the
 * browser's own 16px default rather than the site's 11px base, since sizes is
 * worked out before any stylesheet, so each rhythm step is its value times
 * 11/16. A width that changes in the stylesheets has to change here too, and
 * the production suite checks the two agree.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const CAR_SIZ_STR = '( max-width : 900px ) clamp( 11.45rem, 32.47vw, 15.16rem ), max( 15.16rem, 18.51vw )';                                                                                                   // What: Cartoon Sizes String. Why: The browser picks a copy before it has the stylesheet. How: This gives the hero's portrait ring, horizontal step 023 between rhythm steps p09 and p10 at 900px wide and below, and step 021 with the p10 floor above that.
const FAI_SIZ_STR = '( max-width : 360px ) calc( 100vw - 41px ), ( max-width : 466px ) calc( 50vw - 28.5px ), ( max-width : 900px ) calc( 44.7vw - 4px ), ( max-width : 1539px ) calc( 25vw - 38px ), 346px'; // What: Fair Sizes String. Why: The browser picks a copy before it has the stylesheet. How: This gives the gallery's frame, in one column at 360px wide and below, two at 900px and below, whose gutters start growing past 466px, and four above that.
const POR_SIZ_STR = '( max-width : 430px ) calc( 90vw - 43px ), ( max-width : 900px ) calc( 81.8vw - 8px ), ( max-width : 1539px ) calc( 40.6vw - 46px ), 578px';                                             // What: Portrait Sizes String. Why: The browser picks a copy before it has the stylesheet. How: This gives the About portrait, 90% of the single column at 900px wide and below, whose gutters start growing past 430px, and its share of two columns above that.

const PRO_SIZ_STR = [ // What: Product Sizes String. Why: The browser picks a copy before it has the stylesheet. How: Each entry covers the screens one number of columns fits, narrowest first, joined into one list.


	'( max-width : 329px ) calc( 100vw - 41px )',    // What: One Column Entry. Why: Two cards don't fit the narrowest screens. How: This is the page's width less its gutters.
	'( max-width : 487px ) calc( 50vw - 28.5px )',   // What: Two Column Entry. Why: Most phones fit two. How: This is half of what the gutters leave.
	'( max-width : 655px ) calc( 30.3vw - 11.7px )', // What: Three Column Entry. Why: The largest phones fit three. How: This is a third of what the gutters leave.
	'( max-width : 831px ) calc( 22.7vw - 12.9px )', // What: Four Column Entry. Why: A small tablet fits four. How: This is a quarter of what the gutters leave.
	'( max-width : 1150px ) calc( 16.7vw - 2px )',   // What: Five Column Entry. Why: A larger tablet fits five. How: This is a fifth of what the gutters leave.
	'( max-width : 1539px ) calc( 16.7vw - 33px )',  // What: Six Column Entry. Why: Most laptops fit six. How: This is a sixth of what the gutters leave.
	'( max-width : 1613px ) 224px',                  // What: Capped Six Column Entry. Why: The page has stopped growing, so the cards hold their width. How: This is a sixth of the capped page.
	'( max-width : 1964px ) 273px',                  // What: Capped Five Column Entry. Why: The cards' minimum width outgrows six columns. How: This is a fifth of the capped page.
	'( max-width : 2490px ) 346px',                  // What: Capped Four Column Entry. Why: The cards' minimum width outgrows five columns. How: This is a quarter of the capped page.
	'( max-width : 3367px ) 469px',                  // What: Capped Three Column Entry. Why: The cards' minimum width outgrows four columns. How: This is a third of the capped page.
	'713px'                                          // What: Capped Two Column Entry. Why: The cards' minimum width outgrows three columns. How: This is half of the capped page.


].join( ', ' );

// #endregion Constants



// #region Helpers

// #region phoSetFun

/**
 * phoSetFun = Photo Set Function
 *
 * @summary
 * Writes a photo's copies as an image's srcset, each address with its width in
 * pixels, so the browser can choose the smallest one that's sharp on the
 * screen it's drawing for.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param filNamStr - File Name String: The photo's file name without its
 *                    extension, its row's key in PHO_SIZ_OBJ.
 * @param smaUrlStr - Small URL String: The small copy's address.
 * @param medUrlStr - Medium URL String: The medium copy's address.
 * @param larUrlStr - Large URL String: The full copy's address.
 * @param xsmUrlStr - Extra Small URL String: The extra small copy's address,
 *                    empty by default for a photo without one.
 *
 * @returns The srcset text.
 *
 * @example
 * ```ts
 * phoSetFun('tony-portrait', '/s.webp', '/m.webp', '/l.webp')
 * // => '/s.webp 328w, /m.webp 580w, /l.webp 756w'
 * ```
 *
*/

function phoSetFun ( filNamStr : string, smaUrlStr : string, medUrlStr : string, larUrlStr : string, xsmUrlStr = '' ) : string {


	const phoSizObj = PHO_SIZ_OBJ[ filNamStr ]; // What: Photo Size Object. Why: Each address needs its copy's true width. How: This looks the photo's row up by its file name.



	return `${ xsmUrlStr && `${ xsmUrlStr } ${ phoSizObj.xsmNum }w, ` }${ smaUrlStr } ${ phoSizObj.smaNum }w, ${ medUrlStr } ${ phoSizObj.medNum }w, ${ larUrlStr } ${ phoSizObj.widNum }w`; // What: Source Set Return. Why: The browser reads each copy as an address and a width. How: This joins the copies, smallest first, leaving out the extra small one when it isn't given.


}

// #endregion phoSetFun

// #endregion Helpers



// #region Exports

export { CAR_SIZ_STR, FAI_SIZ_STR, phoSetFun, POR_SIZ_STR, PRO_SIZ_STR }; // What: Named Exports. Why: Each image and the build's preload describe a photo's copies the same way. How: This exports the drawn widths and the srcset writer.

// #endregion Exports



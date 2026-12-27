


// #region Imports

import { chromium      } from '@playwright/test'; // What: Chromium. Why: The photos are scaled and encoded by a real browser's canvas, so no image library is needed. How: This launches Playwright's Chromium.
import { fileURLToPath } from 'node:url';         // What: File URL To Path. Why: Every path is resolved from this script's own location. How: This turns a file URL into a path.
import { readdirSync   } from 'node:fs';          // What: Read Directory Sync. Why: The product photos are found by listing their folder. How: This lists the originals in design/photos/products.
import { readFileSync  } from 'node:fs';          // What: Read File Sync. Why: Each original is handed to the browser as data. How: This reads its bytes.
import { statSync      } from 'node:fs';          // What: Stat Sync. Why: The run reports the photos' sizes before and after. How: This reads each original's size in bytes.
import { writeFileSync } from 'node:fs';          // What: Write File Sync. Why: The encoded photos and their sizes file are saved. How: This writes each one.

// #endregion Imports



/**
 * render.mts = Photo Renderer
 *
 * @summary
 * Rebuilds every photo the site shows from the originals in this folder: the
 * product photos in products/, written as WebP into src/assets/products, and
 * Tony's cartoon and portrait, written into src/pages/home. A piece's photo is
 * cropped to a square, so every product card shows one the same way, at its
 * middle unless CRO_BOX_OBJ names a better part, and any other photo is
 * cropped only where that table says (booth-1 is a phone screenshot, cropped
 * to the photo inside it). Each is then written as several copies, a full one
 * and smaller ones for the screens that need fewer pixels, which the page
 * offers the browser by width. Each copy is scaled down to fit its box, never
 * scaled up, and the full one is no more than three times the largest size the
 * site shows it at. Each is encoded at the lowest quality that shows no
 * difference from the original at the size it's drawn, and the smallest ones
 * lower still where a busy photo would leave a heavy file. It then writes
 * src/pages/home/photo-sizes.ts, the full copy's width and height and the
 * smaller copies' widths, which the page's img elements read so nothing shifts
 * while photos load and the browser can choose between the copies. Run it with
 * npm run photos whenever a photo is added or replaced, or a display size
 * changes.
 *
 * Sections:
 *  - Constants
 *  - Module State
 *  - Helpers
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

type BoxRecTyp = { heiNum : number, widNum : number };                                                // What: Box Record Type. Why: A copy's box is the most room it may take. How: This names its height and width in pixels, Infinity for no limit.
type KinRecTyp = { larObj : BoxRecTyp, medObj : BoxRecTyp, smaObj : BoxRecTyp, xsmObj? : BoxRecTyp }; // What: Kind Record Type. Why: Every kind of photo ships as three copies, and one shown in a product card as a fourth. How: This names the full, medium, small, and extra small copies' boxes.

const BOX_REC_OBJ : Record< string, KinRecTyp > = { // What: Box Record Object. Why: Each kind of photo is shown at a different size. The full copy should be about three times its size on a 1,920px screen, enough for the densest phone screens, while never more than three times the largest size it's shown at, and the smaller copies should suit a phone. How: This maps each kind to its copies' boxes.


	'booth' : { // What: Booth Boxes. Why: The gallery crops a booth shot to fill frames about 348px wide on a 1,920px screen, about 398px at 900px, where it drops to two columns, and about 177px on a phone, and a filter shows it in a product card. How: This caps the widths at three times the 1,920px frame, still about 2.6 times the 900px one, at a dense phone's needs, at a mid-range phone's, and at a product card's on a laptop.


		larObj : { heiNum : Infinity, widNum : 1044 }, // What: Large Object. Why: Dense wide screens need the most pixels. How: This caps the width alone.
		medObj : { heiNum : Infinity, widNum : 560  }, // What: Medium Object. Why: The densest phones draw the frame about 166px wide at 3x. How: This caps the width alone.
		smaObj : { heiNum : Infinity, widNum : 328  }, // What: Small Object. Why: PageSpeed's test phone draws the frame about 310 pixels wide. How: This caps the width alone.
		xsmObj : { heiNum : Infinity, widNum : 224  }  // What: Extra Small Object. Why: A plain laptop screen draws a product card's photo no wider than this. How: This caps the width alone.


	},

	'cartoon' : { // What: Cartoon Boxes. Why: The hero's portrait ring is about 355px wide on a 1,920px screen, growing on wider ones, and about 183px on a phone. How: This caps the widths at three times its 1,920px size, wider than the original's 896px, which it keeps, at a dense phone's needs, and at a mid-range phone's.


		larObj : { heiNum : Infinity, widNum : 1065 }, // What: Large Object. Why: Dense wide screens need the most pixels. How: This caps the width alone.
		medObj : { heiNum : Infinity, widNum : 552  }, // What: Medium Object. Why: The densest phones draw the ring about 183px wide at 3x. How: This caps the width alone.
		smaObj : { heiNum : Infinity, widNum : 322  }  // What: Small Object. Why: PageSpeed's test phone draws the ring about 320 pixels wide. How: This caps the width alone.


	},

	'portrait' : { // What: Portrait Boxes. Why: The About portrait is shown wider than a third of its original, so its full copy keeps its own width, and it's about 328px wide on a phone. How: This caps the widths at the original's 756px, so it's never enlarged, at a mid-range phone's needs, and at a phone's own width.


		larObj : { heiNum : Infinity, widNum : 756 }, // What: Large Object. Why: Dense screens need every pixel the original has. How: This caps the width alone.
		medObj : { heiNum : Infinity, widNum : 580 }, // What: Medium Object. Why: PageSpeed's test phone draws the portrait about 574 pixels wide, as a plain wide screen does. How: This caps the width alone.
		smaObj : { heiNum : Infinity, widNum : 328 }  // What: Small Object. Why: A plain screen draws it no wider than this in a narrow window. How: This caps the width alone.


	},

	'product' : { // What: Product Boxes. Why: A product card shows its photo as a square about 281px wide on a 1,920px screen, growing on wider ones, and about 177px on a phone. How: This caps the widths at three times the 1,920px size, a dense phone's needs, a mid-range phone's, and a laptop's.


		larObj : { heiNum : Infinity, widNum : 843 }, // What: Large Object. Why: Dense wide screens need the most pixels. How: This caps the width alone.
		medObj : { heiNum : Infinity, widNum : 560 }, // What: Medium Object. Why: The densest phones draw the photo about 166px wide at 3x, and a dense 1,920px screen about 272px at 2x. How: This caps the width alone.
		smaObj : { heiNum : Infinity, widNum : 328 }, // What: Small Object. Why: PageSpeed's test phone draws the photo about 310 pixels wide. How: This caps the width alone.
		xsmObj : { heiNum : Infinity, widNum : 224 }  // What: Extra Small Object. Why: A plain laptop screen draws the photo about 189px to 224px wide, six to a row. How: This caps the width alone.


	}


};

type CopRecTyp = { boxStr : keyof KinRecTyp, capBoo : boolean, quaNum : number, sufStr : string }; // What: Copy Record Type. Why: Every photo's copies are described the same way. How: This names a copy's box key, whether its file size is capped, its WebP quality, and the ending its file name takes.

const COP_REC_ARR : CopRecTyp[] = [ // What: Copy Record Array. Why: Every photo ships as several copies, each encoded at the lowest quality that shows no difference at the size it's drawn, so the smaller ones take a lower one. How: Each row names a copy, largest first, and a photo skips one its kind has no box for.


	{ boxStr : 'larObj', capBoo : false, quaNum : 0.85, sufStr : ''        }, // What: Full Copy Row. Why: Dense wide screens need the most pixels. How: This keeps the photo's own name.
	{ boxStr : 'medObj', capBoo : false, quaNum : 0.75, sufStr : '-medium' }, // What: Medium Copy Row. Why: The densest phones and most wide screens need this one. How: This ends its file name in -medium.
	{ boxStr : 'smaObj', capBoo : true,  quaNum : 0.7,  sufStr : '-small'  }, // What: Small Copy Row. Why: Most phones need only this one. How: This ends its file name in -small.
	{ boxStr : 'xsmObj', capBoo : true,  quaNum : 0.7,  sufStr : '-xsmall' }  // What: Extra Small Copy Row. Why: A plain laptop screen needs only this one in a product card. How: This ends its file name in -xsmall.


];

type CroBoxTyp = { heiNum : number, lefNum : number, topNum : number, widNum : number }; // What: Crop Box Type. Why: A crop keeps one rectangle of the original. How: This names its height, left edge, top edge, and width in the original's pixels.

const CRO_BOX_OBJ : Record< string, CroBoxTyp > = { // What: Crop Box Object. Why: An original can carry more than the photo itself, such as booth-1's phone screenshot, and a piece can sit away from its photo's middle. How: This maps a file name to the rectangle to keep, a square for every piece.


	'booth-1'         : { heiNum : 1260, lefNum : 0,   topNum : 394, widNum : 946  }, // What: Booth 1 Crop. Why: booth-1 is a phone screenshot, with the status bar and share buttons above the photo and the phone's controls below it. How: This keeps the photo, measured where the black frame around it ends.
	'car-freshie-5'   : { heiNum : 1179, lefNum : 0,   topNum : 360, widNum : 1179 }, // What: Car Freshie 5 Crop. Why: A centered square would cut the paw print's lower edge. How: This keeps the square around the paw.
	'dog-necklace-17' : { heiNum : 661,  lefNum : 0,   topNum : 0,   widNum : 661  }, // What: Dog Necklace 17 Crop. Why: A centered square would lose the clasp at the photo's left. How: This keeps the left square.
	'pen-topper-2'    : { heiNum : 1179, lefNum : 0,   topNum : 205, widNum : 1179 }, // What: Pen Topper 2 Crop. Why: A centered square would cut through the name at the card's top and the pens' tips. How: This keeps the square that starts just below the name and shows the pens whole.
	'pen-wine-set-3'  : { heiNum : 600,  lefNum : 330, topNum : 20,  widNum : 600  }, // What: Pen And Wine Set 3 Crop. Why: The photo has a white margin with rounded corners, and a square has to choose between its two halves. How: This keeps a square inside the margin that shows both the stoppers and the pens.
	'phone-grip-1'    : { heiNum : 935,  lefNum : 0,   topNum : 30,  widNum : 935  }, // What: Phone Grip 1 Crop. Why: A centered square would cut the bulldog's head. How: This keeps the square around the bulldog.
	'phone-grip-5'    : { heiNum : 900,  lefNum : 50,  topNum : 370, widNum : 900  }, // What: Phone Grip 5 Crop. Why: The photo has a white margin with rounded corners. How: This keeps a square inside the margin, centered on the flower.
	'phone-grip-8'    : { heiNum : 656,  lefNum : 0,   topNum : 440, widNum : 656  }, // What: Phone Grip 8 Crop. Why: The bulldog and its heart mounts sit above the photo's middle. How: This keeps the square around them.
	'tony-cartoon'    : { heiNum : 896,  lefNum : 0,   topNum : 224, widNum : 896  }, // What: Tony Cartoon Crop. Why: The hero's round frame shows only the cartoon's middle square, so the rest would be downloaded unseen. How: This keeps that square, the part the stylesheet's centered cover crop shows.
	'wine-stopper-1'  : { heiNum : 1020, lefNum : 98,  topNum : 46,  widNum : 1020 }  // What: Wine Stopper 1 Crop. Why: The photo has a white margin with rounded corners. How: This keeps a square inside the margin.


};

const PHO_DIR_STR = fileURLToPath( new URL( './', import.meta.url ) );                                  // What: Photo Directory String. Why: The originals live beside this script. How: This resolves this script's own folder.
const PRO_OUT_STR = fileURLToPath( new URL( '../../src/assets/products/', import.meta.url ) );          // What: Products Output String. Why: The product photos are imported from src/assets/products. How: This resolves that folder.
const SIZ_OUT_STR = fileURLToPath( new URL( '../../src/pages/home/photo-sizes.ts', import.meta.url ) ); // What: Sizes Output String. Why: The page reads every photo's width and height from one generated file. How: This resolves where it's written.
const TON_OUT_STR = fileURLToPath( new URL( '../../src/pages/home/', import.meta.url ) );               // What: Tony Output String. Why: Tony's cartoon and portrait are imported from the home page's folder. How: This resolves that folder.

// #endregion Constants



// #region Module State

const PRO_FIL_ARR = readdirSync( `${ PHO_DIR_STR }products` ).filter( ( filCurStr ) => filCurStr.endsWith( '.jpg' ) ).map( ( filCurStr ) => `products/${ filCurStr }` ); // What: Product File Array. Why: Every JPEG product photo in the folder is rebuilt. How: This lists the JPEGs in products/ with their folder.
const SOU_FIL_ARR = [ ...PRO_FIL_ARR, 'tony-cartoon.jpg', 'tony-portrait.jpg' ];                                                                                         // What: Source File Array. Why: Tony's two photos are rebuilt with the products. How: This adds them after the product photos.

// #endregion Module State



// #region Helpers

// #region boxKeyFun

/**
 * boxKeyFun = Box Key Function
 *
 * @summary
 * Picks which boxes a photo's copies fit into from its file name: booth shots,
 * Tony's cartoon, his portrait, and every other product photo each have their
 * own.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param filNamStr - File Name String: The photo's file name without its
 *                    extension, e.g. 'booth-2'.
 *
 * @returns The key of the photo's boxes in BOX_REC_OBJ.
 *
 * @example
 * ```ts
 * boxKeyFun('booth-2') // => 'booth'
 * ```
 *
*/

function boxKeyFun ( filNamStr : string ) : string {


	if ( filNamStr.startsWith( 'booth-' ) ) return 'booth'; // What: Booth Guard. Why: Booth shots fill the gallery's frames. How: This returns their boxes.



	if ( filNamStr === 'tony-cartoon' ) return 'cartoon'; // What: Cartoon Guard. Why: The cartoon fills the hero's ring. How: This returns its boxes.



	if ( filNamStr === 'tony-portrait' ) return 'portrait'; // What: Portrait Guard. Why: The portrait fills the About frame. How: This returns its boxes.



	return 'product'; // What: Product Boxes Return. Why: Every other photo shows a piece in a product card. How: This returns the product boxes.


}

// #endregion boxKeyFun

// #endregion Helpers



// #region Module Init

const broInsObj = await chromium.launch();   // What: Browser Instance Object. Why: The photos are drawn by a real browser. How: This launches Chromium.
const encPagObj = await broInsObj.newPage(); // What: Encode Page Object. Why: The canvas work runs in a page. How: This opens a blank one.



const sizRowArr : [ string, ...number[] ][] = []; // What: Size Row Array. Why: Every photo written adds a row to the sizes file. How: This collects them, each a file name, then the photo's height, its medium, small, and full widths, and its extra small width where it has one.

let aftBytNum = 0; // What: After Bytes Number. Why: The run reports the photos' sizes before and after. How: This adds up the encoded files' sizes.
let befBytNum = 0; // What: Before Bytes Number. Why: The run reports the photos' sizes before and after. How: This adds up the originals' sizes.


for ( const souFilStr of SOU_FIL_ARR ) { // What: Source File Loop. Why: Each original is rebuilt the same way. How: This crops, scales, encodes, and writes one photo's copies per pass.


	const filNamStr = souFilStr.slice( souFilStr.lastIndexOf( '/' ) + 1, -4 );                                             // What: File Name String. Why: The photo is keyed by its name without folder or extension. How: This cuts both off.
	const kinKeyStr = boxKeyFun( filNamStr );                                                                              // What: Kind Key String. Why: The photo's kind decides its boxes and whether it's cropped square. How: This reads the kind from the file name.
	const kinRecObj = BOX_REC_OBJ[ kinKeyStr ];                                                                            // What: Kind Record Object. Why: The photo's copies fit into its kind's boxes. How: This looks them up by kind.
	const souUrlStr = `data:image/jpeg;base64,${ readFileSync( `${ PHO_DIR_STR }${ souFilStr }` ).toString( 'base64' ) }`; // What: Source URL String. Why: A canvas drawn from a file URL can't be read back, while one drawn from data can. How: This hands the original to the page as a data URL.
	const croBoxObj = CRO_BOX_OBJ[ filNamStr ] ?? null;                                                                    // What: Crop Box Object. Why: Only some photos name the part to keep. How: This reads the photo's crop, or null.
	const isaSquBoo = kinKeyStr === 'product';                                                                             // What: Is-A Square Boolean. Why: Every product card shows its photo as a square. How: This is true for a piece's photo.


	const copUseArr = COP_REC_ARR.filter( ( copRecObj ) => kinRecObj[ copRecObj.boxStr ] );                             // What: Copy Used Array. Why: Only a photo shown in a product card needs the extra small copy. How: This keeps the copies the photo's kind has a box for.
	const copConArr = copUseArr.map( ( { boxStr, capBoo, quaNum } ) => ({ ...kinRecObj[ boxStr ]!, capBoo, quaNum }) ); // What: Copy Config Array. Why: The page that encodes can't read this script's tables. How: This gives each copy's box, whether its size is capped, and its quality, largest copy first. // What: Non-Null Note. Why: A kind's extra small box can be missing. How: The filter above dropped every copy without a box.

	const encResArr = await encPagObj.evaluate( async ( [ souUrlStr, croBoxObj, isaSquBoo, copConArr ] ) => { // What: Encode Result Array. Why: The browser crops, scales, and encodes the photo's copies. How: This decodes the original, draws the kept part onto a canvas at each copy's fitted size, and returns each one's WebP data and size.


		const souImaEle = new Image(); // What: Source Image Element. Why: The original has to be decoded before it's drawn. How: This creates an image to load it into.


		souImaEle.src = souUrlStr; // What: Source Address Assignment. Why: The image loads the original's data. How: This sets its source.


		await souImaEle.decode(); // What: Source Decode Wait. Why: Drawing an undecoded image draws nothing. How: This waits until it's ready.


		const { naturalHeight : ownHeiNum, naturalWidth : ownWidNum } = souImaEle; // What: Own Height Number. Why: The part kept is measured from the whole photo. How: This is the original's height. // What: Own Width Number. Why: The part kept is measured from the whole photo. How: This is the original's width.

		const kepHeiNum = isaSquBoo ? Math.min( ownHeiNum, ownWidNum ) : ownHeiNum; // What: Kept Height Number. Why: A square is as large as the photo allows. How: This is the shorter side for a piece, or the whole height.
		const kepWidNum = isaSquBoo ? Math.min( ownHeiNum, ownWidNum ) : ownWidNum; // What: Kept Width Number. Why: A square is as large as the photo allows. How: This is the shorter side for a piece, or the whole width.

		const croUseObj = croBoxObj ?? { heiNum : kepHeiNum, lefNum : ( ownWidNum - kepWidNum ) / 2, topNum : ( ownHeiNum - kepHeiNum ) / 2, widNum : kepWidNum }; // What: Crop Used Object. Why: A photo with no crop of its own keeps its middle. How: This uses the crop, or the kept size centered in the photo.



		return copConArr.map( ( copConObj ) => { // What: Encode Results Return. Why: Node writes each copy and records its size. How: This draws and encodes one copy per box.


			const scaValNum = Math.min( 1, copConObj.widNum / croUseObj.widNum, copConObj.heiNum / croUseObj.heiNum ); // What: Scale Value Number. Why: The copy fits its box but is never enlarged. How: This takes the smaller of the two fits, capped at 1.
			const outHeiNum = Math.round( croUseObj.heiNum * scaValNum );                                              // What: Output Height Number. Why: The canvas is the fitted size. How: This scales the kept height.
			const outWidNum = Math.round( croUseObj.widNum * scaValNum );                                              // What: Output Width Number. Why: The canvas is the fitted size. How: This scales the kept width.
			const outCanEle = document.createElement( 'canvas' );                                                      // What: Output Canvas Element. Why: The photo is redrawn at its new size. How: This creates the canvas.


			outCanEle.height = outHeiNum; // What: Canvas Height Assignment. Why: The canvas has to match the fitted size. How: This sets its height.
			outCanEle.width  = outWidNum; // What: Canvas Width Assignment. Why: The canvas has to match the fitted size. How: This sets its width.


			const outCotObj = outCanEle.getContext( '2d' )!; // What: Output Context Object. Why: Drawing goes through the canvas's 2D context. How: This reads it. // What: Non-Null Note. Why: getContext can return null for an unsupported type. How: Every browser supports a 2D context.


			outCotObj.imageSmoothingQuality = 'high'; // What: Smoothing Quality Assignment. Why: A large downscale should stay sharp without jagged edges. How: This asks for the browser's best resampling.


			outCotObj.drawImage( souImaEle, croUseObj.lefNum, croUseObj.topNum, croUseObj.widNum, croUseObj.heiNum, 0, 0, outWidNum, outHeiNum ); // What: Photo Draw Call. Why: The kept part of the original fills the canvas. How: This draws the crop rectangle scaled to the canvas.


			const encB64Fun = ( quaNum : number ) => outCanEle.toDataURL( 'image/webp', quaNum ).split( ',' )[ 1 ]; // What: Encode Base64 Function. Why: A heavy copy is encoded again at a lower quality. How: This encodes the canvas as WebP and keeps the data after the data URL's comma.



			const maxBytNum = copConObj.capBoo ? outHeiNum * outWidNum / 6 + 4096 : Infinity; // What: Maximum Bytes Number. Why: PageSpeed calls a photo heavy once it's 4 KB over a sixth of a byte per pixel. How: This is that limit for a capped copy, and none for the others.

			let quaCurNum = copConObj.quaNum;       // What: Quality Current Number. Why: A heavy copy steps its quality down. How: This starts at the copy's own quality.
			let b64CurStr = encB64Fun( quaCurNum ); // What: Base64 Current String. Why: The encoded photo crosses back from the page as base64 text. How: This holds the latest encoding.


			while ( b64CurStr.length * 0.75 > maxBytNum && quaCurNum > 0.5 ) { // What: Quality Step Loop. Why: Glitter and beads leave some small copies heavy at the usual quality. How: This lowers the quality a step at a time until the file, three quarters the length of its base64 text, fits the limit, stopping near 0.5, where the loss would start to show.


				quaCurNum -= 0.05;                  // What: Quality Step Decrease. Why: Small steps keep as much quality as the limit allows. How: This lowers it by 0.05.
				b64CurStr = encB64Fun( quaCurNum ); // What: Base64 Current Assignment. Why: The copy is encoded at the new quality. How: This replaces the last encoding.


			}



			return { // What: Encode Result Return. Why: Node writes the file and records its size. How: This hands back the WebP's base64 data, its height, and its width.


				b64Str : b64CurStr, // What: Base64 String. Why: Node writes the file from it. How: This is the last encoding.
				heiNum : outHeiNum, // What: Height Number. Why: The sizes file records the full copy's height. How: This is the canvas's height.
				widNum : outWidNum  // What: Width Number. Why: The sizes file records every copy's width. How: This is the canvas's width.


			};


		} );


	}, [ souUrlStr, croBoxObj, isaSquBoo, copConArr ] as const ); // What: Encode Arguments. Why: The page can't read this script's variables. How: This passes the original, its crop, whether it's kept square, and its copies' boxes and qualities in. // What: Type Assertion Note. Why: Without it the array widens to one mixed type, so the page function's destructured parameters lose their own types. How: as const keeps it a readonly tuple, so each parameter is typed by its position.



	for ( const [ copIndNum, copRecObj ] of copUseArr.entries() ) { // What: Copy Write Loop. Why: Each copy is a file of its own. How: This writes them in the order they were encoded.


		const outBufObj = Buffer.from( encResArr[ copIndNum ].b64Str, 'base64' );                                                       // What: Output Buffer Object. Why: The file is written as bytes. How: This decodes the copy's base64 data.
		const outPatStr = `${ souFilStr.startsWith( 'products/' ) ? PRO_OUT_STR : TON_OUT_STR }${ filNamStr }${ copRecObj.sufStr }.webp`; // What: Output Path String. Why: Product photos and Tony's photos are imported from different folders. How: This picks the folder and adds the copy's ending to the photo's name.


		writeFileSync( outPatStr, outBufObj ); // What: Photo Write Call. Why: The site imports the encoded copy. How: This saves it.


		aftBytNum += outBufObj.length; // What: After Bytes Increase. Why: The total covers every encoded copy. How: This adds this file's size.


	}



	const [ larResObj, medResObj, smaResObj, xsmResObj ] = encResArr; // What: Large Result Object. Why: The full copy's size is the photo's own. How: This is the full copy's result. // What: Medium Result Object. Why: The browser chooses between the copies by width. How: This is the medium copy's result. // What: Small Result Object. Why: The browser chooses between the copies by width. How: This is the small copy's result. // What: Extra Small Result Object. Why: The browser chooses between the copies by width. How: This is the extra small copy's result, or undefined for a photo without one.


	sizRowArr.push( [ filNamStr, larResObj.heiNum, medResObj.widNum, smaResObj.widNum, larResObj.widNum, ...( xsmResObj ? [ xsmResObj.widNum ] : [] ) ] ); // What: Size Row Push. Why: The sizes file lists every photo. How: This adds the photo's name, its height, its medium, small, and full widths, and its extra small width where it has one, which are laid out once every row is in.


	befBytNum += statSync( `${ PHO_DIR_STR }${ souFilStr }` ).size; // What: Before Bytes Increase. Why: The total covers every original. How: This adds this original's size.


}



await broInsObj.close(); // What: Browser Close Call. Why: The script should exit once every photo is written. How: This shuts Chromium down.



sizRowArr.sort( ( rowOneArr, rowTwoArr ) => rowOneArr[ 0 ].localeCompare( rowTwoArr[ 0 ] ) ); // What: Size Row Sort. Why: The sizes file should list its rows in a stable order. How: This sorts them by file name.


const keyWidNum = Math.max( ...sizRowArr.map( ( sizCurArr ) => sizCurArr[ 0 ].length ) ) + 2; // What: Key Width Number. Why: Every row's colon lines up after the longest quoted name. How: This measures the longest name plus its two quotes.

const fieKeyArr = [ 'heiNum', 'medNum', 'smaNum', 'widNum', 'xsmNum' ];                                                                                               // What: Field Key Array. Why: Every row names its fields the same way. How: This lists them in the order the values come, with the one only some photos have last.
const fieWidArr = [ ...fieKeyArr.keys() ].map( ( fieIndNum ) => Math.max( ...sizRowArr.map( ( sizCurArr ) => String( sizCurArr[ fieIndNum + 1 ] ?? '' ).length ) ) ); // What: Field Width Array. Why: Every row's fields line up in columns. How: This measures each field's longest value, skipping a row without it.
const rowTexArr = sizRowArr.map( ( [ , ...sizValArr ] ) => sizValArr.map( ( sizValNum, fieIndNum ) => `${ fieKeyArr[ fieIndNum ] } : ${ sizValNum }${ fieIndNum === sizValArr.length - 1 ? '' : ',' }`.padEnd( fieWidArr[ fieIndNum ] + 10 ) ).join( ' ' ).trimEnd() ); // What: Row Text Array. Why: The rows form an aligned table, as stacked one-line rows do everywhere else. How: This names each of a row's fields and pads all but its last to its column's width, with a comma after each but the last.
const rowWidNum = Math.max( ...rowTexArr.map( ( rowTexStr ) => rowTexStr.length ) ); // What: Row Width Number. Why: Every row's closing brace lines up after the longest row's. How: This measures the longest row.
const sizLinArr = sizRowArr.map( ( [ filNamStr ], rowIndNum ) => `\t${ `'${ filNamStr }'`.padEnd( keyWidNum ) } : { ${ rowTexArr[ rowIndNum ].padEnd( rowWidNum ) } }${ rowIndNum === sizRowArr.length - 1 ? '' : ',' }` ); // What: Size Line Array. Why: Each photo gets a line of its own. How: This puts the quoted name before its fields, padded so the closing braces line up, and only the last row goes without a comma.

const sizTexStr = `


/**
 * photo-sizes.ts = Photo Sizes
 *
 * @summary
 * The width and height in pixels of every photo the site shows, keyed by its
 * file name without the extension, so each img element can carry its
 * intrinsic size and the page doesn't shift while the photos load, and the
 * widths of its smaller copies, so the browser can choose between them. This
 * file is written by design/photos/render.mts each time the photos are
 * rebuilt; edit that script, never this file.
 *
 * Sections:
 *  - Constants
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

type PhoSizTyp = { heiNum : number, medNum : number, smaNum : number, widNum : number, xsmNum? : number }; // What: Photo Size Type. Why: Every photo's size has the same shape. How: This names its height, its medium and small copies' widths, its own width, and its extra small copy's width where it has one, in pixels.

// #region PHO_SIZ_OBJ

/**
 * PHO_SIZ_OBJ = Photo Size Object
 *
 * @summary
 * One row per photo, keyed by its file name without the extension. Every row
 * shares one shape, so no row needs a comment of its own:
 *
 * - \`heiNum\` (Number): Height Number, the full copy's height in pixels.
 *
 * - \`medNum\` (Number): Medium Number, the medium copy's width in pixels.
 *
 * - \`smaNum\` (Number): Small Number, the small copy's width in pixels.
 *
 * - \`widNum\` (Number): Width Number, the full copy's width in pixels.
 *
 * - \`xsmNum\` (Number, optional): Extra Small Number, the extra small copy's
 *   width in pixels, only on a photo a product card shows.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const PHO_SIZ_OBJ : Record< string, PhoSizTyp > = { // What: Photo Size Object. Why: Every img element needs its photo's intrinsic size and its copies' widths. How: The page looks each photo's row up by its file name.


${ sizLinArr.join( '\n' ) }


};

// #endregion PHO_SIZ_OBJ

// #endregion Constants



// #region Exports

export { PHO_SIZ_OBJ }; // What: Named Export. Why: The photo sizes are read by the components that show them. How: This exports the sizes object.

// #endregion Exports


`; // What: Sizes Text String. Why: The sizes file follows the same formatting rules as every other file, so it's written from this template. How: This fills the template with the sorted rows.


writeFileSync( SIZ_OUT_STR, sizTexStr ); // What: Sizes Write Call. Why: The page reads the photos' sizes from this file. How: This saves it.

console.log( `Wrote ${ SOU_FIL_ARR.length } photos in up to ${ COP_REC_ARR.length } sizes each, ${ Math.round( befBytNum / 1024 ).toLocaleString( 'en-US' ) } KB of originals into ${ Math.round( aftBytNum / 1024 ).toLocaleString( 'en-US' ) } KB, and ${ SIZ_OUT_STR }.` ); // What: Result Log Call. Why: The run should say what it wrote. How: This prints the counts, the sizes before and after, and the sizes file's path.

// #endregion Module Init



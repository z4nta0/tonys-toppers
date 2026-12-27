


// #region Imports

import { expect       } from '@playwright/test'; // What: Expect. Why: Each check passes only when the build does what the source promises. How: This asserts on what each check reads, such as the page's preload.
import { readFileSync } from 'node:fs';          // What: Read File Sync. Why: Netlify's caching rule is read from the file itself, since vite preview never applies it. How: This reads public/_headers as text.
import { test         } from '@playwright/test'; // What: Test. Why: Each promise is its own test. How: This declares them.

// #endregion Imports



/**
 * build.spec.ts = Build Spec
 *
 * @summary
 * Checks what only the production build can show, in whichever engine the
 * project runs, such as the preload a build adds to the page for the hero's
 * cartoon and the raw page it writes for the 404 page. The images the page
 * offers by width are checked here too, since the browser trusts what the page
 * says about them: a wrong width would have it fetch a copy too small or too
 * large with nothing looking broken.
 *
 * Sections:
 *  - Constants
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const CAC_VAL_STR = 'public, max-age=31536000, immutable'; // What: Cache Value String. Why: The caching rule is checked, and the preload check answers with it. How: This is the header public/_headers gives every built asset.

// #region SCR_CAS_ARR

/**
 * SCR_CAS_ARR = Screen Case Array
 *
 * @summary
 * The screens the cartoon's preload is checked on, each needing a different
 * copy. Every row shares one shape, so its fields carry no comments of their
 * own:
 *
 * - `carWidNum` (Number): Cartoon Width Number, the width in pixels of the
 *   copy the screen should fetch.
 *
 * - `couPixNum` (Number): Count Pixel Number, the device pixels per CSS pixel.
 *
 * - `ideStr` (String): Identifier String, the screen's name in test titles.
 *
 * - `widNum` (Number): Width Number, the viewport width in CSS pixels.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const SCR_CAS_ARR = [ // What: Screen Case Array. Why: The preload has to pick the hero's copy on every kind of screen, not only one. How: Each row gives a screen and the copy it needs.


	{ carWidNum : 322, couPixNum : 1.75, ideStr : 'mid-range phone', widNum : 412  }, // What: Mid-Range Phone Case. Why: This is the screen PageSpeed tests with. How: This expects the small copy.
	{ carWidNum : 552, couPixNum : 3,    ideStr : 'dense phone',     widNum : 390  }, // What: Dense Phone Case. Why: The sharpest phones need more pixels for the same cartoon. How: This expects the medium copy.
	{ carWidNum : 896, couPixNum : 2,    ideStr : 'dense desktop',   widNum : 1920 }  // What: Dense Desktop Case. Why: The cartoon is drawn largest on a wide screen. How: This expects the largest copy.


];

// #endregion SCR_CAS_ARR

// #endregion Constants



// #region Module Init

for ( const scrCasObj of SCR_CAS_ARR ) { // What: Screen Case Loop. Why: Each screen needs its own copy of the cartoon. How: This declares one test per screen, in a group that sizes its page.


	test.describe( `on a ${ scrCasObj.ideStr }`, () => { // What: Screen Group. Why: A page's pixel density is set before it opens. How: This gives the test inside it the screen's size and density.


		test.use( { deviceScaleFactor : scrCasObj.couPixNum, viewport : { height : 900, width : scrCasObj.widNum } } ); // What: Screen Settings Call. Why: The browser chooses a copy by width and density. How: This sets both for the group.



		test( 'the page preloads the copy of the cartoon the hero shows, fetched once', async ( { page : curPagObj } ) => { // What: Cartoon Preload Test. Why: A preload that picks another copy than the image does is fetched for nothing, and the cartoon then loads late as well. How: This opens the page counting requests for the cartoon, then checks the hero shows the copy the screen needs, that it was the only one asked for before the page is scrolled, and that its entrance never fades it.


			const fetPatArr : string[] = []; // What: Fetched Path Array. Why: A second request shows the preload wasn't reused. How: This collects the path of each cartoon request.


			await curPagObj.route( '**/assets/tony-cartoon*', async ( rouCurObj ) => { // What: Cartoon Route Call. Why: The live site lets browsers keep its assets, and without that header an engine may fetch a preloaded file again. How: This notes each request for the cartoon and answers it with the built file and the live site's caching.


				const resCurObj = await rouCurObj.fetch(); // What: Response Current Object. Why: The page should get the real file. How: This fetches it from the preview server.


				fetPatArr.push( new URL( rouCurObj.request().url() ).pathname ); // What: Fetched Path Push. Why: Every request is counted. How: This records the request's path.

				await rouCurObj.fulfill( { headers : { ...resCurObj.headers(), 'cache-control' : CAC_VAL_STR }, response : resCurObj } ); // What: Cached Reply Call. Why: The page should get the cartoon as the live site sends it. How: This answers with the file and the year-long caching.


			} );

			await curPagObj.goto( '/' ); // What: Home Open Call. Why: The cartoon loads as a visitor first opens the page. How: This loads the root path.


			const herCarObj = curPagObj.locator( '#home img[fetchpriority="high"]' ); // What: Hero Cartoon Object. Why: The preload exists for this image. How: This finds the hero's high priority image.


			await expect.poll( () => herCarObj.evaluate( ( imaCurEle ) => ( imaCurEle as HTMLImageElement ).complete && ( imaCurEle as HTMLImageElement ).currentSrc ) ).toBeTruthy(); // What: Cartoon Loaded Assertion. Why: Its requests are only all in once it has loaded. How: This waits until the image has finished with a chosen copy. // What: Type Assertion Note. Why: The locator's element is typed as a plain element. How: The selector matches only images.


			const pagPatArr = [ ...fetPatArr ]; // What: Page Path Array. Why: Measuring the file below loads it again. How: This keeps only the page's own requests.

			const carRecObj = await herCarObj.evaluate( async ( imaCurEle ) => { // What: Cartoon Record Object. Why: The copy shown and its entrance are both checked. How: This reads the chosen copy's path and true width, and the properties the entrance around the cartoon animates.


				const curSrcStr = ( imaCurEle as HTMLImageElement ).currentSrc; // What: Current Source String. Why: The browser picks one of several copies. How: This is the address it picked. // What: Type Assertion Note. Why: The locator's element is typed as a plain element. How: The selector matches only images.
				const plaImaObj = new Image();                                  // What: Plain Image Object. Why: An image with sizes reports its drawn width rather than its file's. How: This loads the same file with no sizes.

				const aniProArr : string[] = []; // What: Animated Property Array. Why: A fade would record the largest paint late. How: This collects each property the entrance sets.


				plaImaObj.src = curSrcStr; // What: Plain Source Assignment. Why: The file's own width is needed. How: This points it at the chosen copy.


				await plaImaObj.decode(); // What: Plain Decode Wait. Why: The width is known only once the file is read. How: This waits for it.


				for ( let ancCurEle = imaCurEle.parentElement; ancCurEle; ancCurEle = ancCurEle.parentElement ) { // What: Ancestor Loop. Why: The entrance sits on an element around the cartoon. How: This walks up from the cartoon's parent to the page's root.


					for ( const aniCurObj of ancCurEle.getAnimations() ) aniProArr.push( ...( aniCurObj.effect as KeyframeEffect ).getKeyframes().flatMap( ( keyCurObj ) => Object.keys( keyCurObj ) ) ); // What: Animation Loop. Why: The entrance's fill keeps it listed after it ends. How: This adds the properties each animation's keyframes set. // What: Type Assertion Note. Why: An animation's effect is typed as the general kind. How: A CSS animation's effect is always a keyframe effect.


				}



				return { aniProArr, patStr : new URL( curSrcStr ).pathname, widNum : plaImaObj.naturalWidth }; // What: Cartoon Record Return. Why: The assertions run outside the page. How: This hands back all three.


			} );


			expect( carRecObj.widNum ).toBe( scrCasObj.carWidNum );   // What: Copy Chosen Assertion. Why: Too small a copy looks soft and too large a one wastes the visitor's data. How: This checks the hero shows the copy this screen needs.
			expect( pagPatArr ).toEqual( [ carRecObj.patStr ] );      // What: Single Fetch Assertion. Why: A second request means the preload was wasted. How: This checks the shown copy was the only one asked for, once.
			expect( carRecObj.aniProArr ).toContain( 'transform' );   // What: Entrance Slide Assertion. Why: An empty list would pass the check below without proving anything. How: This checks the entrance moves the cartoon.
			expect( carRecObj.aniProArr ).not.toContain( 'opacity' ); // What: No Fade Assertion. Why: Browsers don't count a fully transparent image as painted. How: This checks the entrance never sets its opacity.


		} );


	} );


}



test( 'the raw page offers the same cartoon copies as the hero, at high priority', async ( { page : curPagObj, request : reqCotObj } ) => { // What: Raw Preload Test. Why: The browser can start early only on what the raw page names, and it picks the hero's copy only from the hero's own list. How: This reads the preload from the raw page and compares it with the hero's image.


	const rawHtmStr = await ( await reqCotObj.get( '/' ) ).text();                                      // What: Raw HTML String. Why: The preload has to be there before any script runs. How: This fetches the root's HTML without a browser.
	const preLinArr = rawHtmStr.match( /<link(?=[^>]*rel="preload")(?=[^>]*as="image")[^>]*>/g ) ?? []; // What: Preload Link Array. Why: The page should preload one image. How: This finds every image preload.


	await curPagObj.goto( '/' ); // What: Home Open Call. Why: The hero's image exists only once the script has run. How: This loads the root path.


	const herCarObj = curPagObj.locator( '#home img[fetchpriority="high"]' ); // What: Hero Cartoon Object. Why: The preload exists for this image. How: This finds the hero's high priority image.


	expect( preLinArr ).toHaveLength( 1 );                                                               // What: One Preload Assertion. Why: Each extra preload competes with the first paint. How: This checks the page preloads one image.
	expect( preLinArr[ 0 ] ).toContain( 'fetchpriority="high"' );                                        // What: Preload Priority Assertion. Why: The cartoon is the largest first paint. How: This checks the preload asks for high priority.
	expect( preLinArr[ 0 ] ).toContain( `imagesizes="${ await herCarObj.getAttribute( 'sizes' ) }"` );   // What: Same Sizes Assertion. Why: Different sizes could pick a different copy. How: This checks both give the same ones.
	expect( preLinArr[ 0 ] ).toContain( `imagesrcset="${ await herCarObj.getAttribute( 'srcset' ) }"` ); // What: Same Copies Assertion. Why: The preload has to offer what the hero does. How: This checks both list the same copies.


} );



test( 'the 404 page has a raw page of its own', async ( { page : curPagObj, request : reqCotObj } ) => { // What: Not-Found Page Test. Why: The page is served for every unknown address, so the home page's tags would mislead crawlers and waste a download. How: This checks the raw page's tags, then opens it and checks it shows the 404 page.


	const rawHtmStr = await ( await reqCotObj.get( '/404.html' ) ).text(); // What: Raw HTML String. Why: The tags matter before any script runs. How: This fetches the page's HTML without a browser.


	await curPagObj.goto( '/404.html' ); // What: Page Open Call. Why: vite preview ignores Netlify's rules, so the file is opened by name. How: This loads it, an address the app's router doesn't know either.

	await expect( curPagObj ).toHaveTitle( 'Page Not Found | Tony’s Toppers' ); // What: Not Found Title Assertion. Why: The app inside has to show the 404 page. How: This waits for its title.

	expect( rawHtmStr ).toContain( "<div id='appMouDiv'>" ); // What: App Mount Assertion. Why: An empty answer would pass the checks below without proving anything. How: This checks the raw page holds the app's mount point.
	expect( rawHtmStr ).not.toContain( 'canonical' );          // What: No Canonical Assertion. Why: The canonical names the home page. How: This checks the raw page has none.
	expect( rawHtmStr ).not.toContain( 'as="image"' );         // What: No Cartoon Preload Assertion. Why: The page never shows the hero's cartoon. How: This checks the raw page doesn't ask for it.


} );



test( 'a laptop loads the smallest copy of every product photo, and none is heavy', async ( { page : curPagObj } ) => { // What: Laptop Copies Test. Why: PageSpeed's desktop test found product photos sent far larger than their cards, and the busiest ones heavier than they need to be. How: This opens the page at that test's width, loads every card's photo, and checks each one's width and size.


	await curPagObj.setViewportSize( { height : 940, width : 1350 } ); // What: Viewport Size Call. Why: PageSpeed's desktop test uses this window on a plain screen. How: This sizes the page.

	await curPagObj.goto( '/' ); // What: Home Open Call. Why: The Products grid is on the home page. How: This loads the root path.


	const carImaObj = curPagObj.locator( '#products img[srcset]' ); // What: Card Image Object. Why: Every product card shows one photo. How: This finds them all.


	await carImaObj.last().waitFor( { state : 'attached' } ); // What: Cards Rendered Wait. Why: The cards exist only once the script has run. How: This waits for the last one.


	const proLisArr = await carImaObj.evaluateAll( ( imaEleArr ) => Promise.all( imaEleArr.map( async ( imaCurEle ) => { // What: Problem List Array. Why: One run should report every wrong copy. How: This loads each card's photo and gives a line for one too wide or too heavy.


		const imaObj = imaCurEle as HTMLImageElement; // What: Image Object. Why: The photo's chosen copy is read from it. How: This is the card's image. // What: Type Assertion Note. Why: The locator's elements are typed as plain elements. How: The selector matches only images.


		imaObj.loading = 'eager'; // What: Eager Loading Assignment. Why: A photo below the screen waits until it's scrolled near. How: This has it load now.


		await imaObj.decode(); // What: Photo Decode Wait. Why: The browser has picked a copy only once it loads one. How: This waits until it's ready.


		const filBloObj = await ( await fetch( imaObj.currentSrc ) ).blob(); // What: File Blob Object. Why: The size a visitor downloads is checked. How: This fetches the copy the browser picked.
		const bitMapObj = await createImageBitmap( filBloObj );               // What: Bitmap Object. Why: An image with sizes reports its drawn width rather than its file's. How: This decodes the file by itself.


		const heaLimNum = bitMapObj.height * bitMapObj.width / 6 + 4096; // What: Heavy Limit Number. Why: PageSpeed calls a photo heavy once it's 4 KB over a sixth of a byte per pixel. How: This works that limit out for this file.



		return bitMapObj.width === 224 && filBloObj.size <= heaLimNum ? '' : `${ imaObj.currentSrc.split( '/' ).pop() } is ${ bitMapObj.width }px wide and ${ filBloObj.size.toLocaleString( 'en-US' ) } bytes`; // What: Copy Problem Return. Why: A failure should name the file. How: This gives a line for a copy too wide or too heavy and nothing otherwise.


	} ) ) );


	expect( proLisArr.length ).toBeGreaterThan( 0 );       // What: Cards Found Assertion. Why: An empty grid would pass the check below without proving anything. How: This checks at least one card was read.
	expect( proLisArr.filter( Boolean ) ).toEqual( [] );   // What: Right Copies Assertion. Why: Every card should load the copy its size needs. How: This checks no card gave a line, printing any that did.


} );



test( 'every image tells the browser its true widths', async ( { page : curPagObj } ) => { // What: Image Widths Test. Why: The browser picks a copy from the widths the page claims, before it has the stylesheet or the files. How: This compares each image's sizes with the width it's drawn at across the breakpoints, then each copy's listed width with its file's.


	const proLisArr : string[] = []; // What: Problem List Array. Why: One run should report every wrong width. How: This collects a line for each.


	for ( const widCurNum of [ 320, 390, 412, 600, 768, 900, 901, 1000, 1280, 1440, 1600, 1920, 2560, 3440 ] ) { // What: Width Loop. Why: The photos are sized by the number of columns beside them, which changes from phones to the widest screens. How: This checks every image at each width.


		await curPagObj.setViewportSize( { height : 900, width : widCurNum } ); // What: Viewport Size Call. Why: The drawn width depends on the screen's. How: This sizes the page.

		await curPagObj.goto( '/' ); // What: Home Open Call. Why: The home page draws every photo. How: This loads the root path at the new width.

		await curPagObj.locator( '#about img[srcset]' ).waitFor( { state : 'attached' } ); // What: Page Rendered Wait. Why: The images exist only once the script has run. How: This waits for the last one on the page.


		proLisArr.push( ...await curPagObj.locator( 'img[srcset]' ).evaluateAll( ( imaEleArr, scrWidNum ) => imaEleArr.flatMap( ( imaCurEle ) => { // What: Sizes Problem Push. Why: A sizes value that drifts from the stylesheet picks the wrong copy. How: This measures each image's sizes against its drawn width and adds a line where they differ by more than a few pixels.


			const claBoxEle = document.createElement( 'div' );                                                                                                                                                      // What: Claimed Box Element. Why: The browser can work a sizes length out as a width. How: This box takes the claimed width.
			const claWidStr = ( imaCurEle as HTMLImageElement ).sizes.split( /,\s*(?![^(]*\))/ ).find( ( sizCurStr ) => !sizCurStr.startsWith( '( max-width' ) || scrWidNum <= Number( sizCurStr.match( /\d+/ )![ 0 ] ) )!.replace( /^\( max-width : \d+px \) /, '' ).replace( /([\d.]+)rem/g, ( _matTexStr, remValStr ) => `${ Number( remValStr ) * 16 }px` ); // What: Claimed Width String. Why: sizes lists a width per screen. How: This takes the first whose condition this screen meets, with each rem written as the browser's 16px default, since the page's own rem is smaller. // What: Type Assertion Note. Why: The locator's elements are typed as plain elements. How: The selector matches only images. // What: Non-Null Note. Why: A match or find can come back empty. How: Each condition holds a number, and the last width has no condition.


			claBoxEle.style.width = claWidStr; // What: Claimed Width Assignment. Why: The browser does the arithmetic. How: This sets the box's width to the claimed length.


			document.body.append( claBoxEle ); // What: Claimed Box Append Call. Why: Only an element on the page has a width. How: This adds the box.


			const claWidNum = parseFloat( getComputedStyle( claBoxEle ).width ); // What: Claimed Width Number. Why: This is what the browser believes. How: This reads the box's width.
			const draWidNum = parseFloat( getComputedStyle( imaCurEle ).width ); // What: Drawn Width Number. Why: This is what the stylesheet does. How: This reads the image's width.


			claBoxEle.remove(); // What: Claimed Box Removal Call. Why: The box was only for measuring. How: This takes it off the page.



			return Math.abs( claWidNum - draWidNum ) > Math.max( 4, draWidNum * 0.03 ) ? [ `${ ( imaCurEle as HTMLImageElement ).src.split( '/' ).pop() } at ${ scrWidNum }px wide claims ${ claWidNum }px and is drawn ${ draWidNum }px` ] : []; // What: Sizes Problem Return. Why: A few pixels either way rarely change the copy picked, and the gutters don't grow in a straight line. How: This gives a line only for a gap over 4px and 3% of the drawn width.


		} ), widCurNum ) );


	}



	proLisArr.push( ...await curPagObj.locator( 'img[srcset]' ).evaluateAll( async ( imaEleArr ) => { // What: Copy Problem Push. Why: A copy rendered at a new size leaves its listed width wrong. How: This loads every listed copy and adds a line where the file's width isn't the one listed.


		const souLisArr = [ ...new Set( imaEleArr.flatMap( ( imaCurEle ) => ( imaCurEle as HTMLImageElement ).srcset.split( ', ' ) ) ) ]; // What: Source List Array. Why: Several images offer the same copies. How: This lists each address and width once. // What: Type Assertion Note. Why: The locator's elements are typed as plain elements. How: The selector matches only images.


		return ( await Promise.all( souLisArr.map( async ( souCurStr ) => { // What: Copy Problem Return. Why: Every copy is checked. How: This loads them together and keeps the lines that aren't empty.


			const [ souUrlStr, souWidStr ] = souCurStr.split( ' ' ); // What: Source URL String. Why: The file has to be loaded. How: This is the copy's address. // What: Source Width String. Why: This is what the page claims. How: This is the listed width, such as 426w.

			const souImaObj = new Image(); // What: Source Image Object. Why: The file's own width is needed. How: This loads it with no sizes.


			souImaObj.src = souUrlStr; // What: Source Address Assignment. Why: The image loads from the listed address. How: This sets it.


			await souImaObj.decode(); // What: Source Decode Wait. Why: The width is known only once the file is read. How: This waits for it.



			return `${ souImaObj.naturalWidth }w` === souWidStr ? '' : `${ souUrlStr } is listed as ${ souWidStr } and is ${ souImaObj.naturalWidth }px wide`; // What: Copy Problem Line Return. Why: A failure should name the file. How: This gives a line for a wrong width and nothing otherwise.


		} ) ) ).filter( Boolean );


	} ) );


	expect( proLisArr ).toEqual( [] ); // What: True Widths Assertion. Why: Every claim has to hold. How: This checks no problem was collected, printing any that were.


} );



test( '_headers lets browsers keep the built assets for a year', ( { browserName : broNamStr } ) => { // What: Asset Caching Test. Why: Without the rule, a returning visitor's browser asks after every asset again. How: This reads the headers file and checks the assets folder's rule.


	test.skip( broNamStr !== 'chromium', 'This check reads a file, which is the same in every engine, so it runs in Chromium only.' ); // What: Chromium Only Skip. Why: Running a file check three times proves nothing more. How: This skips it outside the Chromium project.



	expect( readFileSync( new URL( '../../public/_headers', import.meta.url ), 'utf8' ) ).toContain( `\n/assets/*\n\tCache-Control: ${ CAC_VAL_STR }\n` ); // What: Cache Rule Assertion. Why: Each asset's name changes with its contents, so it never goes stale. How: This checks the rule covers /assets/ with a year-long, immutable cache.


} );

// #endregion Module Init



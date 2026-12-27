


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
 * - `heiNum` (Number): Height Number, the full copy's height in pixels.
 *
 * - `medNum` (Number): Medium Number, the medium copy's width in pixels.
 *
 * - `smaNum` (Number): Small Number, the small copy's width in pixels.
 *
 * - `widNum` (Number): Width Number, the full copy's width in pixels.
 *
 * - `xsmNum` (Number, optional): Extra Small Number, the extra small copy's
 *   width in pixels, only on a photo a product card shows.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const PHO_SIZ_OBJ : Record< string, PhoSizTyp > = { // What: Photo Size Object. Why: Every img element needs its photo's intrinsic size and its copies' widths. How: The page looks each photo's row up by its file name.


	'booth-1'           : { heiNum : 1260, medNum : 560, smaNum : 328, widNum : 946,  xsmNum : 224 },
	'booth-2'           : { heiNum : 1259, medNum : 560, smaNum : 328, widNum : 1044, xsmNum : 224 },
	'booth-3'           : { heiNum : 2048, medNum : 560, smaNum : 328, widNum : 1004, xsmNum : 224 },
	'booth-4'           : { heiNum : 1376, medNum : 560, smaNum : 328, widNum : 1044, xsmNum : 224 },
	'car-freshie-1'     : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'car-freshie-2'     : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'car-freshie-3'     : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'car-freshie-4'     : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'car-freshie-5'     : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-1'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-10'   : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-11'   : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-12'   : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-13'   : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-14'   : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-15'   : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-16'   : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-17'   : { heiNum : 661,  medNum : 560, smaNum : 328, widNum : 661,  xsmNum : 224 },
	'dog-necklace-18'   : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-19'   : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-2'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-3'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-4'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-5'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-6'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-7'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-8'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'dog-necklace-9'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'keychain-1'        : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'name-badge-reel-1' : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-topper-1'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-topper-10'     : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-topper-11'     : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-topper-2'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-topper-3'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-topper-4'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-topper-5'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-topper-6'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-topper-7'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-topper-8'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-topper-9'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-wine-set-1'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-wine-set-2'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'pen-wine-set-3'    : { heiNum : 600,  medNum : 560, smaNum : 328, widNum : 600,  xsmNum : 224 },
	'phone-grip-1'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'phone-grip-2'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'phone-grip-3'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'phone-grip-4'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'phone-grip-5'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'phone-grip-6'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'phone-grip-7'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'phone-grip-8'      : { heiNum : 656,  medNum : 560, smaNum : 328, widNum : 656,  xsmNum : 224 },
	'phone-grip-9'      : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 },
	'tony-cartoon'      : { heiNum : 896,  medNum : 552, smaNum : 322, widNum : 896                },
	'tony-portrait'     : { heiNum : 952,  medNum : 580, smaNum : 328, widNum : 756                },
	'wine-stopper-1'    : { heiNum : 843,  medNum : 560, smaNum : 328, widNum : 843,  xsmNum : 224 }


};

// #endregion PHO_SIZ_OBJ

// #endregion Constants



// #region Exports

export { PHO_SIZ_OBJ }; // What: Named Export. Why: The photo sizes are read by the components that show them. How: This exports the sizes object.

// #endregion Exports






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

type PhoSizTyp = { heiNum : number, medNum : number, smaNum : number, widNum : number }; // What: Photo Size Type. Why: Every photo's size has the same shape. How: This names its height, its medium and small copies' widths, and its own width in pixels.

// #region PHO_SIZ_OBJ

/**
 * PHO_SIZ_OBJ = Photo Size Object
 *
 * @summary
 * One row per photo, keyed by its file name without the extension. Every row
 * has the same four fields, so no row needs a comment of its own:
 *
 * - `heiNum` (Number): Height Number, the full copy's height in pixels.
 *
 * - `medNum` (Number): Medium Number, the medium copy's width in pixels.
 *
 * - `smaNum` (Number): Small Number, the small copy's width in pixels.
 *
 * - `widNum` (Number): Width Number, the full copy's width in pixels.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const PHO_SIZ_OBJ : Record< string, PhoSizTyp > = { // What: Photo Size Object. Why: Every img element needs its photo's intrinsic size and its copies' widths. How: The page looks each photo's row up by its file name.


	'booth-1'           : { heiNum : 1260, medNum : 560, smaNum : 328, widNum : 946  },
	'booth-2'           : { heiNum : 1259, medNum : 560, smaNum : 328, widNum : 1044 },
	'booth-3'           : { heiNum : 2048, medNum : 560, smaNum : 328, widNum : 1004 },
	'booth-4'           : { heiNum : 1376, medNum : 560, smaNum : 328, widNum : 1044 },
	'car-freshie-1'     : { heiNum : 1118, medNum : 560, smaNum : 328, widNum : 843  },
	'car-freshie-2'     : { heiNum : 1121, medNum : 560, smaNum : 328, widNum : 843  },
	'car-freshie-3'     : { heiNum : 737,  medNum : 560, smaNum : 328, widNum : 843  },
	'car-freshie-4'     : { heiNum : 639,  medNum : 560, smaNum : 328, widNum : 843  },
	'car-freshie-5'     : { heiNum : 1113, medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-1'    : { heiNum : 1125, medNum : 522, smaNum : 305, widNum : 786  },
	'dog-necklace-10'   : { heiNum : 971,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-11'   : { heiNum : 1115, medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-12'   : { heiNum : 859,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-13'   : { heiNum : 1110, medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-14'   : { heiNum : 792,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-15'   : { heiNum : 862,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-16'   : { heiNum : 819,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-17'   : { heiNum : 473,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-18'   : { heiNum : 625,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-19'   : { heiNum : 931,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-2'    : { heiNum : 833,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-3'    : { heiNum : 899,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-4'    : { heiNum : 1069, medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-5'    : { heiNum : 1014, medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-6'    : { heiNum : 830,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-7'    : { heiNum : 1121, medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-8'    : { heiNum : 726,  medNum : 560, smaNum : 328, widNum : 843  },
	'dog-necklace-9'    : { heiNum : 1005, medNum : 560, smaNum : 328, widNum : 843  },
	'keychain-1'        : { heiNum : 1115, medNum : 560, smaNum : 328, widNum : 843  },
	'name-badge-reel-1' : { heiNum : 690,  medNum : 560, smaNum : 328, widNum : 843  },
	'pen-topper-1'      : { heiNum : 821,  medNum : 560, smaNum : 328, widNum : 843  },
	'pen-topper-10'     : { heiNum : 1044, medNum : 560, smaNum : 328, widNum : 843  },
	'pen-topper-11'     : { heiNum : 1053, medNum : 560, smaNum : 328, widNum : 843  },
	'pen-topper-2'      : { heiNum : 1000, medNum : 560, smaNum : 328, widNum : 843  },
	'pen-topper-3'      : { heiNum : 1102, medNum : 560, smaNum : 328, widNum : 843  },
	'pen-topper-4'      : { heiNum : 804,  medNum : 560, smaNum : 328, widNum : 843  },
	'pen-topper-5'      : { heiNum : 1017, medNum : 560, smaNum : 328, widNum : 843  },
	'pen-topper-6'      : { heiNum : 955,  medNum : 560, smaNum : 328, widNum : 843  },
	'pen-topper-7'      : { heiNum : 902,  medNum : 560, smaNum : 328, widNum : 843  },
	'pen-topper-8'      : { heiNum : 930,  medNum : 560, smaNum : 328, widNum : 843  },
	'pen-topper-9'      : { heiNum : 833,  medNum : 560, smaNum : 328, widNum : 843  },
	'pen-wine-set-1'    : { heiNum : 1040, medNum : 560, smaNum : 328, widNum : 843  },
	'pen-wine-set-2'    : { heiNum : 995,  medNum : 560, smaNum : 328, widNum : 843  },
	'pen-wine-set-3'    : { heiNum : 459,  medNum : 560, smaNum : 328, widNum : 843  },
	'phone-grip-1'      : { heiNum : 1125, medNum : 446, smaNum : 261, widNum : 672  },
	'phone-grip-2'      : { heiNum : 741,  medNum : 560, smaNum : 328, widNum : 843  },
	'phone-grip-3'      : { heiNum : 777,  medNum : 560, smaNum : 328, widNum : 843  },
	'phone-grip-4'      : { heiNum : 676,  medNum : 560, smaNum : 328, widNum : 843  },
	'phone-grip-5'      : { heiNum : 1125, medNum : 426, smaNum : 249, widNum : 642  },
	'phone-grip-6'      : { heiNum : 801,  medNum : 560, smaNum : 328, widNum : 843  },
	'phone-grip-7'      : { heiNum : 997,  medNum : 560, smaNum : 328, widNum : 843  },
	'phone-grip-8'      : { heiNum : 1125, medNum : 312, smaNum : 182, widNum : 469  },
	'phone-grip-9'      : { heiNum : 823,  medNum : 560, smaNum : 328, widNum : 843  },
	'tony-cartoon'      : { heiNum : 896,  medNum : 552, smaNum : 322, widNum : 896  },
	'tony-portrait'     : { heiNum : 952,  medNum : 580, smaNum : 328, widNum : 756  },
	'wine-stopper-1'    : { heiNum : 784,  medNum : 560, smaNum : 328, widNum : 843  }


};

// #endregion PHO_SIZ_OBJ

// #endregion Constants



// #region Exports

export { PHO_SIZ_OBJ }; // What: Named Export. Why: The photo sizes are read by the components that show them. How: This exports the sizes object.

// #endregion Exports



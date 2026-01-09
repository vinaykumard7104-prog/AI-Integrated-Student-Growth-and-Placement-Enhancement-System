// src/data/aptitude/AllQuestions.js
// This file combines all category-specific arrays into a single export.
// It imports the arrays from the sibling files in the same folder.

import Quantitative, { headerImage as qHeader } from './Quantitative';
import Logical, { headerImage as lHeader } from './Logical';
import Verbal, { headerImage as vHeader } from './Verbal';
import DataInterpretation, { headerImage as dHeader } from './DataInterpretation';
import MentalAbility, { headerImage as mHeader } from './MentalAbility';

// Use the headerImage from one of the files (they all point to the same uploaded image)
export const headerImage = qHeader || lHeader || vHeader || dHeader || mHeader || '/mnt/data/Screenshot 2025-11-25 122231.png';

export const AllQuestions = [
  ...Quantitative,
  ...Logical,
  ...Verbal,
  ...DataInterpretation,
  ...MentalAbility
];

// Also export a categories map for quick filtering
export const Categories = {
  Quantitative,
  Logical,
  Verbal,
  DataInterpretation,
  MentalAbility
};

export default AllQuestions;
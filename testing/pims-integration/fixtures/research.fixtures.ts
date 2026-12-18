export interface PropertyResearchData {
  name: string;
  purposes: string[];
  required: 'Yes' | 'No' | 'Unknown';
  obtained: 'Yes' | 'No' | 'Unknown';
  reference: string;
  comments: string;
}

export const propertyResearch: PropertyResearchData[] = [
  {
    name: 'PID 004-537-360',
    purposes: ['Classification', 'Unregistered Interest'],
    required: 'Yes',
    obtained: 'Unknown',
    reference: 'Automation - Document Reference for Property 1',
    comments: 'Automation - Summary Notes for Property of Interest 1',
  },
  {
    name: 'PID 014-816-563',
    purposes: ['District Other', 'Research', 'Issue'],
    required: 'No',
    obtained: 'Yes',
    reference: 'Automation - Document Reference for Property 2',
    comments: 'Automation - Summary Notes for Property of Interest 2',
  },
  {
    name: 'PID 007-095-333',
    purposes: ['FOI'],
    required: 'Unknown',
    obtained: 'No',
    reference: 'Automation - Document Reference for Property 3',
    comments: 'Automation - Summary Notes for Property of Interest 3',
  },
];

export const updatedPropertyResearch: PropertyResearchData = {
  name: 'Property 1 edited',
  purposes: ['Land Issue'],
  required: 'No',
  obtained: 'Yes',
  reference: 'Automation - Edited Document Reference for Property 1',
  comments: 'Automation - Edited Summary notes for POI 1',
};

export const researchMapPid = '006-706-983';
export const researchPropertyPids = ['015-279-511', '015-891-909', '018-353-690'];

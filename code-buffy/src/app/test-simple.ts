import { Component } from '@angular/core';

@Component({
  selector: 'app-test',
  template: `
    <div style="padding: 20px; font-family: Arial, sans-serif;">
      <h1>Test Component Working!</h1>
      <p>If you can see this, Angular is loading correctly.</p>
      <button (click)="testClick()" style="padding: 10px; margin: 10px;">Test Button</button>
      @if (clicked) {
        <div>Button was clicked!</div>
      }
    </div>
  `,
  imports: []
})
export class TestSimple {
  clicked = false;
  
  testClick() {
    this.clicked = true;
    console.log('Test button clicked!');
  }
}
